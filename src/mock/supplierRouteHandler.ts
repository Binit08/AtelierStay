import { NextRequest, NextResponse } from 'next/server';
import { validateSearchParams } from '../domain/validation';
import { simulateSupplierResponse, type SupplierKey } from './supplierSimulator';

/** Creates a Next.js GET route handler for a simulated hotel supplier. */
export function createSupplierRouteHandler(supplier: SupplierKey) {
  return async function GET(request: NextRequest): Promise<NextResponse> {
    const { searchParams } = request.nextUrl;
    const validation = validateSearchParams({
      city: searchParams.get('city') ?? '',
      checkIn: searchParams.get('checkIn') ?? '',
      checkOut: searchParams.get('checkOut') ?? '',
      scenario: searchParams.get('scenario') ?? undefined,
    });

    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const attemptKey = searchParams.get('attemptKey') || 'default';
    try {
      const result = await simulateSupplierResponse({
        supplier,
        city: validation.data.city,
        checkIn: validation.data.checkIn,
        checkOut: validation.data.checkOut,
        scenario: validation.data.scenario ?? 'normal',
        attemptKey,
        signal: request.signal,
      });
      return NextResponse.json(result.body, {
        status: result.status,
        headers: { 'Cache-Control': 'no-store' },
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return new NextResponse(null, { status: 499 });
      }
      return NextResponse.json({ error: 'Supplier simulation error' }, { status: 500 });
    }
  };
}
