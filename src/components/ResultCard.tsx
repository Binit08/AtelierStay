import Link from 'next/link';
import type { SearchResponse } from '@/domain/types';

interface ResultCardProps {
  result: SearchResponse;
  onReset?: () => void;
}

/** Displays the winning hotel offer in INR or a calm editorial empty state. */
export function ResultCard({ result, onReset }: ResultCardProps) {
  if (result.status === 'NO_HOTELS_FOUND' || !result.bestOffer) {
    return (
      <div className="animate-fade-rise py-6 text-center">
        <h2 className="font-serif text-3xl text-[#0f172a]">
          {result.message || 'No hotels found'}
        </h2>
        <p className="mx-auto mt-2 max-w-[420px] text-sm text-[hsl(215,25%,32%)]">
          Try adjusting your destination, check-in dates, or switching the simulation scenario to Normal.
        </p>
      </div>
    );
  }

  const { name, price, supplier, hotelId } = result.bestOffer;
  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(price);

  return (
    <div className="animate-fade-rise rounded-2xl border border-black/10 bg-white/75 p-6 shadow-sm md:p-8">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div className="text-left">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-emerald-800">
              Best Rate Found
            </span>
            <span className="rounded-full bg-black px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-white">
              {supplier}
            </span>
          </div>
          <h2 className="font-serif text-4xl leading-tight text-[#0f172a]">{name}</h2>
          <p className="mt-2 text-sm text-[hsl(215,25%,32%)]">
            Offer ID: <span className="font-mono text-[#0f172a]">{hotelId}</span> &bull; Verified via Temporal
          </p>
        </div>

        <div className="text-left md:text-right">
          <p className="mb-1 text-xs font-medium uppercase tracking-wider text-[hsl(215,25%,32%)]">
            Best Stay Rate
          </p>
          <p className="font-serif text-5xl text-[#0f172a]">{formattedPrice}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-4">
        <Link
          href="/workflows"
          className="text-xs font-medium uppercase tracking-wider text-[#0f172a]/70 transition-colors hover:text-[#0f172a]"
        >
          View workflow run &rarr;
        </Link>
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="cursor-pointer text-xs font-medium uppercase tracking-wider text-[#0f172a]/60 transition-colors hover:text-[#0f172a]"
          >
            Clear result
          </button>
        )}
      </div>
    </div>
  );
}
