'use client';

import { useCallback, useEffect, useState } from 'react';
import { ErrorAlert } from './ErrorAlert';

interface WorkflowRun {
  workflowId: string;
  runId: string;
  status: string;
  taskQueue: string;
  historyLength: number;
  startTime: string;
  closeTime?: string;
}

const STATUS_COLORS: Record<string, string> = {
  COMPLETED: 'bg-emerald-100 text-emerald-800',
  RUNNING: 'bg-blue-100 text-blue-800',
  CANCELED: 'bg-amber-100 text-amber-800',
  FAILED: 'bg-red-100 text-red-800',
  TIMED_OUT: 'bg-red-100 text-red-800',
};

function formatDuration(start: string, close?: string): string {
  if (!close) return 'In progress';
  const ms = new Date(close).getTime() - new Date(start).getTime();
  return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(2)}s`;
}

/** Displays live Temporal workflow execution history fetched from /api/workflows. */
export function WorkflowHistoryList() {
  const [runs, setRuns] = useState<WorkflowRun[]>([]);
  const [uiUrl, setUiUrl] = useState('http://localhost:8233');
  const [namespace, setNamespace] = useState('default');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRuns = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/workflows', { cache: 'no-store' });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        setError(data?.error || `Failed to load workflows (HTTP ${res.status})`);
        return;
      }
      setRuns(data.workflows ?? []);
      if (data.temporalUiUrl) setUiUrl(data.temporalUiUrl);
      if (data.namespace) setNamespace(data.namespace);
    } catch {
      setError('Unable to reach /api/workflows.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRuns();
  }, [loadRuns]);

  return (
    <div className="frosted-surface w-full max-w-[960px] rounded-[32px] p-6 shadow-sm md:p-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="text-left">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0f172a]/60">
            Task Queue: hotel-rate-comparator
          </p>
          <p className="text-sm text-[hsl(215,25%,32%)]">Showing up to 15 recent runs</p>
        </div>
        <button
          type="button"
          onClick={() => void loadRuns()}
          disabled={loading}
          className="pill-button cursor-pointer bg-black px-6 py-2.5 text-sm font-medium text-white disabled:opacity-50"
        >
          {loading ? 'Refreshing...' : 'Refresh History'}
        </button>
      </div>

      {error && <ErrorAlert message={error} />}

      {!error && !loading && runs.length === 0 && (
        <p className="py-8 text-sm text-[hsl(215,25%,32%)]">
          No workflow executions recorded yet. Run a comparison on the home page first.
        </p>
      )}

      <div className="space-y-3">
        {runs.map((run) => (
          <div key={run.runId} className="flex flex-col justify-between gap-3 rounded-2xl border border-black/10 bg-white/70 p-4 text-left md:flex-row md:items-center">
            <div>
              <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${STATUS_COLORS[run.status] ?? 'bg-slate-100 text-slate-800'}`}>
                {run.status}
              </span>
              <p className="mt-1.5 font-mono text-xs text-[#0f172a]">{run.workflowId}</p>
              <p className="mt-0.5 text-xs text-[hsl(215,25%,32%)]">
                Started {new Date(run.startTime).toLocaleTimeString()} &bull; {run.historyLength} events &bull; {formatDuration(run.startTime, run.closeTime)}
              </p>
            </div>
            <a
              href={`${uiUrl}/namespaces/${namespace}/workflows/${encodeURIComponent(run.workflowId)}`}
              target="_blank"
              rel="noreferrer"
              className="pill-button inline-flex items-center justify-center border border-black/20 bg-white px-4 py-2 text-xs font-medium text-[#0f172a] hover:bg-black hover:text-white"
            >
              Inspect in Temporal UI &rarr;
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
