'use client';

import { SIMULATION_SCENARIOS, type SearchParams, type SimulationScenario } from '@/domain/types';
import { CityAutocomplete } from './CityAutocomplete';
import { SCENARIO_LABELS } from './scenarioLabels';

interface SearchFormProps {
  values: SearchParams;
  isLoading: boolean;
  onChange: (next: SearchParams) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

const LABEL_CLASS = 'px-1 text-[12px] font-semibold uppercase tracking-wider text-[#0f172a]/65';
const FIELD_CLASS =
  'w-full rounded-2xl border border-black/10 bg-white/60 px-4 py-3.5 text-sm text-[#0f172a] placeholder:text-[#0f172a]/40 transition-all focus:border-black/25 focus:bg-white/85 focus:outline-none focus:ring-2 focus:ring-black/5';

/** Renders the editorial 4-column search form with scenario selector and pill actions. */
export function SearchForm({ values, isLoading, onChange, onSubmit, onCancel }: SearchFormProps) {
  const updateField = <K extends keyof SearchParams>(key: K, value: SearchParams[K]) => {
    onChange({ ...values, [key]: value });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-8"
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-2 text-left">
          <label htmlFor="city" className={LABEL_CLASS}>Destination</label>
          <CityAutocomplete
            id="city"
            value={values.city}
            onChange={(city) => updateField('city', city)}
            className={`${FIELD_CLASS} scroll-mt-28`}
          />
        </div>

        <div className="flex flex-col gap-2 text-left">
          <label htmlFor="checkIn" className={LABEL_CLASS}>Check-in</label>
          <input
            id="checkIn"
            type="date"
            required
            value={values.checkIn}
            onChange={(e) => updateField('checkIn', e.target.value)}
            className={FIELD_CLASS}
          />
        </div>

        <div className="flex flex-col gap-2 text-left">
          <label htmlFor="checkOut" className={LABEL_CLASS}>Check-out</label>
          <input
            id="checkOut"
            type="date"
            required
            value={values.checkOut}
            onChange={(e) => updateField('checkOut', e.target.value)}
            className={FIELD_CLASS}
          />
        </div>

        <div className="flex flex-col gap-2 text-left">
          <label htmlFor="scenario" className={LABEL_CLASS}>Simulation</label>
          <div className="relative">
            <select
              id="scenario"
              value={values.scenario ?? 'normal'}
              onChange={(e) => updateField('scenario', e.target.value as SimulationScenario)}
              className={`${FIELD_CLASS} scroll-mt-28 cursor-pointer appearance-none pr-10`}
            >
              {SIMULATION_SCENARIOS.map((scenario) => (
                <option key={scenario} value={scenario}>
                  {SCENARIO_LABELS[scenario]}
                </option>
              ))}
            </select>
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-[#0f172a]/60">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                <path d="M6 8l4 4 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center gap-4 pt-2 md:flex-row">
        <button
          type="submit"
          disabled={isLoading}
          className="pill-button w-full cursor-pointer bg-black px-14 py-5 text-[16px] font-medium text-white shadow-xl shadow-black/10 disabled:pointer-events-none disabled:opacity-50 md:w-auto"
        >
          {isLoading ? 'Comparing Rates...' : 'Compare Hotel Rates'}
        </button>
        {isLoading && (
          <button
            type="button"
            onClick={onCancel}
            className="pill-button w-full cursor-pointer border-2 border-red-500/25 bg-white/70 px-10 py-5 text-[16px] font-medium text-red-700 hover:bg-red-50 md:w-auto"
          >
            Cancel Search
          </button>
        )}
      </div>
    </form>
  );
}
