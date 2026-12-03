import { beforeEach, describe, expect, it } from 'vitest';
import {
  delayWithAbort,
  resetAttemptCounts,
  simulateSupplierResponse,
} from '@/mock/supplierSimulator';

describe('simulateSupplierResponse', () => {
  beforeEach(() => {
    resetAttemptCounts();
  });

  it('fails twice and succeeds on 3rd attempt for a-flaky-2x per attemptKey', async () => {
    const req = {
      supplier: 'A' as const,
      city: 'Paris',
      scenario: 'a-flaky-2x' as const,
      attemptKey: 'wf-123',
    };

    const first = await simulateSupplierResponse(req);
    const second = await simulateSupplierResponse(req);
    const third = await simulateSupplierResponse(req);

    expect(first.status).toBe(500);
    expect(second.status).toBe(500);
    expect(third.status).toBe(200);
    expect(Array.isArray(third.body)).toBe(true);
  });

  it('isolates attemptKey counters across workflows', async () => {
    const r1 = await simulateSupplierResponse({
      supplier: 'A', city: 'Paris', scenario: 'a-flaky-2x', attemptKey: 'wf-1',
    });
    const r2 = await simulateSupplierResponse({
      supplier: 'A', city: 'Paris', scenario: 'a-flaky-2x', attemptKey: 'wf-2',
    });

    expect(r1.status).toBe(500);
    expect(r2.status).toBe(500);
  });

  it('aborts delayWithAbort immediately when signal aborts', async () => {
    const controller = new AbortController();
    const promise = delayWithAbort(6500, controller.signal);
    controller.abort();

    await expect(promise).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('returns identical lowest price for tie, real city hotels, and scales by nights', async () => {
    const tieA = await simulateSupplierResponse({
      supplier: 'A', city: 'Mumbai', checkIn: '2026-12-10', checkOut: '2026-12-12', scenario: 'tie', attemptKey: 't1',
    });
    const tieB = await simulateSupplierResponse({
      supplier: 'B', city: 'Mumbai', checkIn: '2026-12-10', checkOut: '2026-12-12', scenario: 'tie', attemptKey: 't1',
    });
    const oneNight = await simulateSupplierResponse({
      supplier: 'A', city: 'Mumbai', checkIn: '2026-12-10', checkOut: '2026-12-11', scenario: 'normal', attemptKey: 'n1',
    });

    expect(Array.isArray(tieA.body) && tieA.body[0].name).toBe('The Taj Mahal Palace, Mumbai');
    expect(Array.isArray(tieA.body) && Array.isArray(tieB.body) && tieA.body[0].price === tieB.body[0].price).toBe(true);
    expect(Array.isArray(oneNight.body) && oneNight.body[0].price).toBe(14500);
  });

  it('returns empty array for a-empty scenario', async () => {
    const emptyA = await simulateSupplierResponse({
      supplier: 'A', city: 'NYC', scenario: 'a-empty', attemptKey: 'e1',
    });
    expect(emptyA).toEqual({ status: 200, body: [] });
  });
});
