import type { SimulationScenario } from '../domain/types';
import { resolveCityCatalog } from './hotelCatalog';

export type SupplierKey = 'A' | 'B';

export interface RawHotelOffer {
  hotelId: string;
  name: string;
  price: number;
}

export interface SimulationRequest {
  supplier: SupplierKey;
  city: string;
  checkIn?: string;
  checkOut?: string;
  scenario: SimulationScenario;
  attemptKey: string;
  signal?: AbortSignal;
}

export interface SimulationResult {
  status: number;
  body: RawHotelOffer[] | { error: string };
}

const globalForAttempts = globalThis as typeof globalThis & {
  __supplierAttemptCounts?: Map<string, number>;
};

function getAttemptStore(): Map<string, number> {
  if (!globalForAttempts.__supplierAttemptCounts) {
    globalForAttempts.__supplierAttemptCounts = new Map<string, number>();
  }
  return globalForAttempts.__supplierAttemptCounts;
}

/** Clears tracked attempt counts (useful in tests). */
export function resetAttemptCounts(): void {
  getAttemptStore().clear();
}

/** Waits for `ms` milliseconds unless `signal` aborts first. */
export function delayWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(new DOMException('Aborted', 'AbortError'));
  }
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function computeStayNights(checkIn?: string, checkOut?: string): number {
  if (!checkIn || !checkOut) return 1;
  const start = Date.parse(`${checkIn}T00:00:00Z`);
  const end = Date.parse(`${checkOut}T00:00:00Z`);
  const nights = Math.round((end - start) / 86_400_000);
  return Number.isFinite(nights) && nights > 0 ? nights : 1;
}

const MULTIPLIERS: Record<
  'normal' | 'a-cheaper' | 'b-cheaper' | 'tie' | 'a-flaky-2x',
  Record<SupplierKey, [number, number]>
> = {
  normal: { A: [1.0, 1.24], B: [0.94, 1.18] },
  'a-cheaper': { A: [0.78, 1.02], B: [1.0, 1.22] },
  'b-cheaper': { A: [1.0, 1.24], B: [0.76, 0.98] },
  tie: { A: [0.9, 1.18], B: [0.9, 1.14] },
  'a-flaky-2x': { A: [0.84, 1.08], B: [0.94, 1.18] },
};

function buildOffers(req: SimulationRequest): RawHotelOffer[] {
  const catalog = resolveCityCatalog(req.city);
  const nights = computeStayNights(req.checkIn, req.checkOut);
  const key = req.scenario in MULTIPLIERS ? (req.scenario as keyof typeof MULTIPLIERS) : 'normal';
  const [m1, m2] = MULTIPLIERS[key][req.supplier];
  const names = req.supplier === 'A' ? catalog.hotelsA : catalog.hotelsB;
  const prefix = req.supplier.toLowerCase();

  return [
    { hotelId: `${prefix}-1`, name: names[0], price: Math.round(catalog.baseNightlyInr * nights * m1) },
    { hotelId: `${prefix}-2`, name: names[1], price: Math.round(catalog.baseNightlyInr * nights * m2) },
  ];
}

/** Simulates supplier responses using real city hotels and stay-length INR pricing. */
export async function simulateSupplierResponse(req: SimulationRequest): Promise<SimulationResult> {
  const { supplier, scenario, attemptKey, signal } = req;

  if (scenario === 'both-fail' || (scenario === 'a-fails' && supplier === 'A')) {
    return { status: 500, body: { error: `Supplier ${supplier} upstream failure` } };
  }
  if (scenario === 'both-empty' || (scenario === 'a-empty' && supplier === 'A')) {
    return { status: 200, body: [] };
  }
  if (scenario === 'a-flaky-2x' && supplier === 'A') {
    const store = getAttemptStore();
    if (store.size > 1000) store.clear();
    const key = `${supplier}:${attemptKey}`;
    const attempt = (store.get(key) ?? 0) + 1;
    store.set(key, attempt);
    if (attempt <= 2) {
      return { status: 500, body: { error: `Supplier A transient error (attempt ${attempt})` } };
    }
  }
  if (scenario === 'a-slow-timeout' && supplier === 'A') {
    await delayWithAbort(6500, signal);
  }

  return { status: 200, body: buildOffers(req) };
}
