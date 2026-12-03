'use client';

interface StaySummaryProps {
  checkIn: string;
  checkOut: string;
}

/** Shows computed night count or an inline date-order hint beneath the search fields. */
export function StaySummary({ checkIn, checkOut }: StaySummaryProps) {
  const start = Date.parse(`${checkIn}T00:00:00Z`);
  const end = Date.parse(`${checkOut}T00:00:00Z`);

  if (Number.isNaN(start) || Number.isNaN(end)) {
    return null;
  }

  const nights = Math.round((end - start) / 86_400_000);
  if (nights <= 0) {
    return (
      <p className="mt-4 text-xs font-medium text-amber-800">
        Check-out date must be after check-in date.
      </p>
    );
  }

  return (
    <p className="mt-4 text-xs font-medium tracking-wide text-[#0f172a]/60">
      {nights} {nights === 1 ? 'night' : 'nights'} &bull; Parallel quote from Supplier A &amp; Supplier B
    </p>
  );
}
