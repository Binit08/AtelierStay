import { NativeConnection, Worker } from '@temporalio/worker';
import * as activities from './activities';
import { HOTEL_TASK_QUEUE } from './constants';

async function run(): Promise<void> {
  const address = process.env.TEMPORAL_ADDRESS || 'localhost:7233';
  const connection = await NativeConnection.connect({ address });

  const worker = await Worker.create({
    connection,
    namespace: process.env.TEMPORAL_NAMESPACE || 'default',
    taskQueue: HOTEL_TASK_QUEUE,
    workflowsPath: require.resolve('./workflows'),
    activities,
  });

  const shutdown = () => {
    console.log('Shutting down Temporal worker...');
    worker.shutdown();
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);

  try {
    console.log(`Temporal worker listening on "${HOTEL_TASK_QUEUE}" (${address})`);
    await worker.run();
  } finally {
    await connection.close();
  }
}

run().catch((err) => {
  console.error('Temporal worker failed:', err);
  process.exit(1);
});
