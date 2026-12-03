'use client';

import { useEffect, useState } from 'react';
import { EditorialShell } from '@/components/EditorialShell';
import { ErrorAlert } from '@/components/ErrorAlert';
import { LoadingStatus } from '@/components/LoadingStatus';
import { ResultCard } from '@/components/ResultCard';
import { SearchForm } from '@/components/SearchForm';
import { StaySummary } from '@/components/StaySummary';
import { SIMULATION_SCENARIOS, type SearchParams, type SimulationScenario } from '@/domain/types';
import { useHotelSearch } from '@/hooks/useHotelSearch';

const DEFAULT_PARAMS: SearchParams = {
  city: 'San Francisco',
  checkIn: '2026-12-10',
  checkOut: '2026-12-13',
  scenario: 'normal',
};

function offsetIsoDate(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function HomePage() {
  const [params, setParams] = useState<SearchParams>(DEFAULT_PARAMS);
  const { isLoading, result, error, search, cancel, reset } = useHotelSearch();
  const hasStateFeedback = isLoading || Boolean(error) || Boolean(result);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const requested = query.get('scenario') as SimulationScenario | null;
    const scenario =
      requested && SIMULATION_SCENARIOS.includes(requested) ? requested : undefined;

    setParams((prev) => ({
      ...prev,
      checkIn: offsetIsoDate(1),
      checkOut: offsetIsoDate(4),
      ...(scenario ? { scenario } : {}),
    }));

    if (query.get('focus') === 'city') {
      document.getElementById('city')?.focus();
    }
  }, []);

  const focusCity = () => {
    const el = document.getElementById('city');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el?.focus();
  };

  return (
    <EditorialShell onFocusSearch={focusCity}>
      <div className="mb-12 max-w-[820px] pt-6 text-center">
        <h1 className="animate-fade-rise font-serif text-[48px] font-normal leading-[0.95] tracking-[-2.46px] text-[#0f172a] md:text-[80px]">
          Compare quiet <em className="not-italic opacity-75">luxury</em> rates
        </h1>
        <p className="animate-fade-rise animate-delay-200 mx-auto mt-6 max-w-[670px] text-[18px] leading-[1.625] text-[hsl(215,25%,32%)]">
          Real-time parallel rate comparison across Supplier A and Supplier B, orchestrated by
          durable Temporal workflows.
        </p>
      </div>

      <section
        id="comparator"
        className="animate-fade-rise animate-delay-400 frosted-surface w-full max-w-[920px] scroll-mt-28 rounded-[32px] p-6 shadow-sm md:p-10"
      >
        <SearchForm
          values={params}
          isLoading={isLoading}
          onChange={setParams}
          onSubmit={() => void search(params)}
          onCancel={cancel}
        />
        <StaySummary checkIn={params.checkIn} checkOut={params.checkOut} />

        {hasStateFeedback && (
          <div className="mt-8 border-t border-black/10 pt-8">
            {isLoading && <LoadingStatus />}
            {error && <ErrorAlert message={error} />}
            {result && <ResultCard result={result} onReset={reset} />}
          </div>
        )}
      </section>
    </EditorialShell>
  );
}
