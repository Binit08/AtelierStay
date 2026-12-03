import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  HotelSearchService,
  SearchAbortedError,
  SuppliersUnavailableError,
  WorkflowTimeoutError,
} from '@/services/hotelSearchService';
import { POST } from '@/app/api/search-hotels/route';

function makeRequest(body: unknown): NextRequest {
  return new NextRequest('http://127.0.0.1:3000/api/search-hotels', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

describe('POST /api/search-hotels', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns 400 on malformed JSON or invalid dates', async () => {
    const badJson = await POST(makeRequest('{bad-json'));
    const badDates = await POST(
      makeRequest({ city: 'Paris', checkIn: '2026-12-12', checkOut: '2026-12-10' }),
    );

    expect(badJson.status).toBe(400);
    expect(badDates.status).toBe(400);
  });

  it('returns 200 with bestOffer when search succeeds', async () => {
    vi.spyOn(HotelSearchService, 'search').mockResolvedValueOnce({
      status: 'SUCCESS',
      bestOffer: {
        hotelId: 'a-1',
        name: 'Paris Grand Horizon',
        price: 120,
        supplier: 'Supplier A',
      },
    });

    const res = await POST(
      makeRequest({ city: 'Paris', checkIn: '2026-12-10', checkOut: '2026-12-12' }),
    );
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toMatchObject({ status: 'SUCCESS' });
  });

  it('maps SearchAbortedError (499), SuppliersUnavailableError (502), WorkflowTimeoutError (504), and Transport (503)', async () => {
    const valid = { city: 'Paris', checkIn: '2026-12-10', checkOut: '2026-12-12' };

    vi.spyOn(HotelSearchService, 'search').mockRejectedValueOnce(new SearchAbortedError());
    expect((await POST(makeRequest(valid))).status).toBe(499);

    vi.spyOn(HotelSearchService, 'search').mockRejectedValueOnce(new SuppliersUnavailableError());
    expect((await POST(makeRequest(valid))).status).toBe(502);

    vi.spyOn(HotelSearchService, 'search').mockRejectedValueOnce(new WorkflowTimeoutError());
    expect((await POST(makeRequest(valid))).status).toBe(504);

    vi.spyOn(HotelSearchService, 'search').mockRejectedValueOnce(
      new Error('Failed to connect before the deadline'),
    );
    expect((await POST(makeRequest(valid))).status).toBe(503);
  });

  it('throws SearchAbortedError immediately if abortSignal is already aborted', async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      HotelSearchService.search(
        { city: 'Paris', checkIn: '2026-12-10', checkOut: '2026-12-12' },
        controller.signal,
      ),
    ).rejects.toBeInstanceOf(SearchAbortedError);
  });
});
