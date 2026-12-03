import { NextResponse } from 'next/server';
import { isTemporalTransportError } from '@/services/temporalErrors';
import {
  getTemporalNamespace,
  getTemporalUiBaseUrl,
  listRecentWorkflows,
} from '@/services/workflowListService';

/** Returns recent hotel comparison workflow executions from Temporal. */
export async function GET(): Promise<NextResponse> {
  try {
    const workflows = await listRecentWorkflows();
    return NextResponse.json(
      {
        workflows,
        namespace: getTemporalNamespace(),
        temporalUiUrl: getTemporalUiBaseUrl(),
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    if (isTemporalTransportError(error)) {
      return NextResponse.json(
        { error: 'Temporal server is unavailable. Start `npm run temporal` to inspect workflows.' },
        { status: 503 },
      );
    }
    console.error('Failed to list workflows:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Unable to fetch workflow history' }, { status: 500 });
  }
}
