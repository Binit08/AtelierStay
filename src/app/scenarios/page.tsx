import { EditorialShell } from '@/components/EditorialShell';
import { ScenarioCatalog } from '@/components/ScenarioCatalog';

export default function ScenariosPage() {
  return (
    <EditorialShell>
      <div className="mb-10 max-w-[780px] text-center">
        <h1 className="animate-fade-rise font-serif text-[44px] font-normal leading-[0.95] tracking-[-2px] text-[#0f172a] md:text-[68px]">
          Fault &amp; rate <em className="not-italic opacity-75">scenarios</em>
        </h1>
        <p className="animate-fade-rise animate-delay-200 mx-auto mt-5 max-w-[640px] text-[17px] leading-[1.6] text-[hsl(215,25%,32%)]">
          Explore every fault-injection mode supported by the supplier simulator and launch any scenario directly in the comparator.
        </p>
      </div>

      <div className="animate-fade-rise animate-delay-400 flex w-full justify-center">
        <ScenarioCatalog />
      </div>
    </EditorialShell>
  );
}
