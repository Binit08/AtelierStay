/** Detects Temporal gRPC/transport connectivity errors for clean 503 mapping. */
export function isTemporalTransportError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  if (error.name === 'TransportError' || error.name === 'ServiceError') {
    return true;
  }
  const msg = error.message.toLowerCase();
  return (
    msg.includes('connect') ||
    msg.includes('unavailable') ||
    msg.includes('econnrefused') ||
    msg.includes('deadline')
  );
}
