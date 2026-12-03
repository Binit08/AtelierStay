'use client';

import { useState } from 'react';
import { SIMULATION_SCENARIOS, type SimulationScenario } from '@/domain/types';
import { CityAutocomplete } from './CityAutocomplete';
import { SCENARIO_LABELS } from './scenarioLabels';

interface SupplierProbeResult {
  label: string;
  endpoint: string;
  status: number;
  latencyMs: number;
  offers: Array<{ hotelId: string; name: string; price: number }>;
  error?: string;
}

const formatInr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);

async function probeEndpoint(label: string, endpoint: string, city: string, scenario: SimulationScenario): Promise<SupplierProbeResult> {
  const start = performance.now();
  const params = new URLSearchParams({ city, checkIn: '2026-12-10', checkOut: '2026-12-13', scenario });
  const res = await fetch(`${endpoint}?${params.toString()}`);
  const latencyMs = Math.round(performance.now() - start);
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    return { label, endpoint, status: res.status, latencyMs, offers: [], error: body?.error || `HTTP ${res.status}` };
  }
  return { label, endpoint, status: res.status, latencyMs, offers: Array.isArray(body) ? body : [] };
}

/** Interactive probe showing live raw offers and latency from Supplier A and B. */
export function SupplierProbeCard() {
  const [city, setCity] = useState('Mumbai');
  const [scenario, setScenario] = useState<SimulationScenario>('normal');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SupplierProbeResult[] | null>(null);

  const runProbe = async () => {
    setLoading(true);
    try {
      const next = await Promise.all([
        probeEndpoint('Supplier A', '/supplierA/hotels', city, scenario),
        probeEndpoint('Supplier B', '/supplierB/hotels', city, scenario),
      ]);
      setResults(next);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="frosted-surface w-full max-w-[960px] rounded-[32px] p-6 shadow-sm md:p-10">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <CityAutocomplete
          id="probe-city"
          value={city}
          onChange={setCity}
          placeholder="City"
          className="w-full rounded-2xl border border-black/10 bg-white/65 px-4 py-3 text-sm text-[#0f172a] focus:outline-none"
        />
        <select
          value={scenario}
          onChange={(e) => setScenario(e.target.value as SimulationScenario)}
          aria-label="Scenario"
          className="rounded-2xl border border-black/10 bg-white/65 px-4 py-3 text-sm text-[#0f172a] focus:outline-none"
        >
          {SIMULATION_SCENARIOS.map((s) => (
            <option key={s} value={s}>{SCENARIO_LABELS[s]}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => void runProbe()}
          disabled={loading}
          className="pill-button cursor-pointer bg-black px-8 py-3 text-sm font-medium text-white disabled:opacity-50"
        >
          {loading ? 'Probing...' : 'Probe Both Suppliers'}
        </button>
      </div>

      {results && (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {results.map((item) => (
            <div key={item.label} className="rounded-2xl border border-black/10 bg-white/70 p-5 text-left">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#0f172a]">{item.label}</h2>
                <span className="rounded-full bg-black/5 px-2.5 py-0.5 font-mono text-xs text-[#0f172a]">
                  HTTP {item.status} &bull; {item.latencyMs}ms
                </span>
              </div>
              <p className="mt-1 font-mono text-xs text-[hsl(215,25%,32%)]">{item.endpoint}</p>
              {item.error ? (
                <p className="mt-4 text-sm text-red-700">{item.error}</p>
              ) : item.offers.length === 0 ? (
                <p className="mt-4 text-sm italic text-[hsl(215,25%,32%)]">Returned empty array []</p>
              ) : (
                <ul className="mt-4 space-y-2">
                  {item.offers.map((offer) => (
                    <li key={offer.hotelId} className="flex items-center justify-between rounded-xl bg-white/80 px-3 py-2 text-sm">
                      <span>{offer.name}</span>
                      <span className="font-semibold">{formatInr(offer.price)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
