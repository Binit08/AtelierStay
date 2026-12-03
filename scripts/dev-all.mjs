import { execFileSync, spawn } from 'node:child_process';
import net from 'node:net';

const children = [];
let shuttingDown = false;

function prefixStream(stream, label) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.length > 0) process.stdout.write(`[${label}] ${line}\n`);
    }
  });
}

function killChild(child) {
  if (!child.pid || child.killed) return;
  if (process.platform === 'win32') {
    try {
      execFileSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    } catch {
      child.kill();
    }
    return;
  }
  child.kill('SIGTERM');
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) killChild(child);
  setTimeout(() => process.exit(exitCode), 500);
}

function startProcess(label, command, args) {
  const child = spawn(command, args, {
    stdio: ['ignore', 'pipe', 'pipe'],
    env: process.env,
    shell: process.platform === 'win32',
  });
  children.push(child);
  prefixStream(child.stdout, label);
  prefixStream(child.stderr, label);
  child.on('error', (err) => {
    if (err.code === 'ENOENT' && command === 'temporal') {
      console.error(
        '[launcher] Temporal CLI not found. Install via "brew install temporal" (macOS) or "winget install Temporal.TemporalCLI" (Windows).',
      );
    } else {
      console.error(`[${label}] failed to start: ${err.message}`);
    }
    shutdown(1);
  });
  child.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`[${label}] exited unexpectedly with code ${code ?? 1}`);
      shutdown(code ?? 1);
    }
  });
  return child;
}

function waitForPort(host, port, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve, reject) => {
    const attempt = () => {
      if (shuttingDown) return reject(new Error('Shutdown requested'));
      const socket = net.createConnection({ host, port });
      socket.once('connect', () => {
        socket.end();
        resolve();
      });
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() > deadline) {
          reject(new Error(`Timed out waiting for ${host}:${port}`));
        } else {
          setTimeout(attempt, 300);
        }
      });
    };
    attempt();
  });
}

process.once('SIGINT', () => shutdown(0));
process.once('SIGTERM', () => shutdown(0));

async function main() {
  console.log('[launcher] Starting Temporal server, worker, and Next.js...');
  startProcess('temporal', 'temporal', [
    'server', 'start-dev', '--ip', '127.0.0.1', '--port', '7233', '--ui-port', '8233',
  ]);
  await waitForPort('127.0.0.1', 7233);
  console.log('[launcher] Temporal ready on localhost:7233. Starting worker & Next.js...');
  startProcess('worker', 'npm', ['run', 'worker']);
  startProcess('next', 'npm', ['run', 'dev']);
}

main().catch((err) => {
  console.error('[launcher] Failed to start:', err.message);
  shutdown(1);
});
