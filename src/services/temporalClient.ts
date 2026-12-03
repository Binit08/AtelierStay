import { Client, Connection } from '@temporalio/client';

const globalForTemporal = globalThis as typeof globalThis & {
  __temporalClientPromise?: Promise<Client>;
};

async function createTemporalClient(): Promise<Client> {
  const address = process.env.TEMPORAL_ADDRESS || 'localhost:7233';
  const namespace = process.env.TEMPORAL_NAMESPACE || 'default';
  const connection = await Connection.connect({ address });
  return new Client({ connection, namespace });
}

/** Clears the cached Temporal client so the next call reconnects cleanly. */
export function resetTemporalClient(): void {
  globalForTemporal.__temporalClientPromise = undefined;
}

/** Lazily initializes and caches a singleton Temporal Client instance. */
export async function getTemporalClient(): Promise<Client> {
  if (!globalForTemporal.__temporalClientPromise) {
    globalForTemporal.__temporalClientPromise = createTemporalClient().catch((err) => {
      globalForTemporal.__temporalClientPromise = undefined;
      throw err;
    });
  }
  return globalForTemporal.__temporalClientPromise;
}
