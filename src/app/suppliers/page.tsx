import { EditorialShell } from '@/components/EditorialShell';
import { SupplierProbeCard } from '@/components/SupplierProbeCard';

const SUPPLIER_SPECS = [
  {
    name: 'Supplier A',
    route: '/supplierA/hotels → /api/supplierA/hotels',
    notes: 'Preferred deterministically on exact price ties. Simulates faults, empty lists, 6.5s timeout, and 2x transient retries.',
  },
  {
    name: 'Supplier B',
    route: '/supplierB/hotels → /api/supplierB/hotels',
    notes: 'Queried concurrently via Promise.allSettled. Serves resilient fallback rates whenever Supplier A fails or times out.',
  },
];

export default function SuppliersPage() {
  return (
    <EditorialShell>
      <div className="mb-10 max-w-[780px] text-center">
        <h1 className="animate-fade-rise font-serif text-[44px] font-normal leading-[0.95] tracking-[-2px] text-[#0f172a] md:text-[68px]">
          Live supplier <em className="not-italic opacity-75">endpoints</em>
        </h1>
        <p className="animate-fade-rise animate-delay-200 mx-auto mt-5 max-w-[620px] text-[17px] leading-[1.6] text-[hsl(215,25%,32%)]">
          Inspect rewrite routes, deterministic tie-breaking rules, and probe raw JSON offers directly from both hotel suppliers.
        </p>
      </div>

      <div className="animate-fade-rise animate-delay-200 mb-8 grid w-full max-w-[960px] grid-cols-1 gap-5 md:grid-cols-2">
        {SUPPLIER_SPECS.map((spec) => (
          <div key={spec.name} className="frosted-surface rounded-2xl p-6 text-left">
            <h2 className="font-serif text-3xl text-[#0f172a]">{spec.name}</h2>
            <p className="mt-1 font-mono text-xs text-[#0f172a]/70">{spec.route}</p>
            <p className="mt-3 text-sm leading-relaxed text-[hsl(215,25%,32%)]">{spec.notes}</p>
          </div>
        ))}
      </div>

      <div className="animate-fade-rise animate-delay-400 flex w-full justify-center">
        <SupplierProbeCard />
      </div>
    </EditorialShell>
  );
}
