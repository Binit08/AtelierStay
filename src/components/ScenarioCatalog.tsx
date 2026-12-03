import Link from 'next/link';
import type { SimulationScenario } from '@/domain/types';

interface ScenarioSpec {
  id: SimulationScenario;
  title: string;
  behavior: string;
  outcome: string;
}

const SCENARIO_SPECS: ScenarioSpec[] = [
  { id: 'normal', title: 'Normal', behavior: 'A: ₹6,850 • B: ₹6,499', outcome: 'HTTP 200 — Supplier B wins' },
  { id: 'a-cheaper', title: 'Supplier A Cheaper', behavior: 'A: ₹4,850 • B: ₹5,999', outcome: 'HTTP 200 — Supplier A wins' },
  { id: 'b-cheaper', title: 'Supplier B Cheaper', behavior: 'A: ₹6,400 • B: ₹4,499', outcome: 'HTTP 200 — Supplier B wins' },
  { id: 'tie', title: 'Exact Price Tie', behavior: 'A: ₹5,500 • B: ₹5,500', outcome: 'HTTP 200 — Supplier A tie-break' },
  { id: 'a-fails', title: 'Supplier A Fails', behavior: 'A: HTTP 500 (3x) • B: ₹6,499', outcome: 'HTTP 200 — Falls back to B' },
  { id: 'both-fail', title: 'Both Suppliers Fail', behavior: 'A & B: HTTP 500 after retries', outcome: 'HTTP 502 — Non-retryable error' },
  { id: 'a-empty', title: 'Supplier A Empty', behavior: 'A: [] • B: ₹6,499', outcome: 'HTTP 200 — Supplier B wins' },
  { id: 'both-empty', title: 'Both Empty', behavior: 'A: [] • B: []', outcome: 'HTTP 200 — NO_HOTELS_FOUND' },
  { id: 'a-slow-timeout', title: 'Supplier A Slow (>5s)', behavior: 'A: 6.5s delay • B: ₹6,499', outcome: 'HTTP 200 — A times out, B wins' },
  { id: 'a-flaky-2x', title: 'Supplier A Flaky 2x', behavior: 'A: 500 twice, ₹5,250 on 3rd', outcome: 'HTTP 200 — A recovers & wins' },
];

/** Editorial catalog of all simulation scenarios with direct links to test on `/`. */
export function ScenarioCatalog() {
  return (
    <div className="grid w-full max-w-[960px] grid-cols-1 gap-4 md:grid-cols-2">
      {SCENARIO_SPECS.map((item) => (
        <div key={item.id} className="frosted-surface flex flex-col justify-between rounded-2xl p-6 text-left">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-2xl text-[#0f172a]">{item.title}</h2>
              <code className="rounded-full bg-black/5 px-2.5 py-0.5 text-xs text-[#0f172a]">{item.id}</code>
            </div>
            <p className="mt-2 text-sm text-[hsl(215,25%,32%)]">{item.behavior}</p>
            <p className="mt-1 text-xs font-medium text-[#0f172a]/80">{item.outcome}</p>
          </div>
          <div className="mt-5">
            <Link
              href={`/?scenario=${item.id}`}
              className="pill-button inline-flex bg-black px-5 py-2 text-xs font-medium text-white"
            >
              Try in Comparator &rarr;
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
