import { NextRequest, NextResponse } from 'next/server';
import { validateSearchParams } from '@/domain/validation';
import {
  HotelSearchService,
  SearchAbortedError,
  SuppliersUnavailableError,
  WorkflowTimeoutError,
} from '@/services/hotelSearchService';
import { isTemporalTransportError } from '@/services/temporalErrors';

/** Handles hotel rate comparison requests via Temporal workflow execution. */
export async function POST(request: NextRequest): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  const validation = validateSearchParams(body);
  if (!validation.success) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    const result = await HotelSearchService.search(validation.data, request.signal);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof SearchAbortedError) {
      return NextResponse.json({ error: error.message }, { status: 499 });
    }
    if (error instanceof WorkflowTimeoutError) {
      return NextResponse.json({ error: error.message }, { status: 504 });
    }
    if (error instanceof SuppliersUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }
    if (isTemporalTransportError(error)) {
      return NextResponse.json(
        { error: 'Temporal server is unavailable. Ensure Temporal dev server and worker are running.' },
        { status: 503 },
      );
    }
    console.error('Hotel search failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Unable to complete hotel rate comparison' }, { status: 500 });
  }
}
