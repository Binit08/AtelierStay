import { EditorialShell } from '@/components/EditorialShell';
import { WorkflowHistoryList } from '@/components/WorkflowHistoryList';

export default function WorkflowsPage() {
  return (
    <EditorialShell>
      <div className="mb-10 max-w-[780px] text-center">
        <h1 className="animate-fade-rise font-serif text-[44px] font-normal leading-[0.95] tracking-[-2px] text-[#0f172a] md:text-[68px]">
          Live workflow <em className="not-italic opacity-75">history</em>
        </h1>
        <p className="animate-fade-rise animate-delay-200 mx-auto mt-5 max-w-[640px] text-[17px] leading-[1.6] text-[hsl(215,25%,32%)]">
          Real-time executions of <code className="rounded bg-white/50 px-1.5 py-0.5 text-sm">compareHotelRatesWorkflow</code> with 5s activity timeout and 3 exponential retries.
        </p>
      </div>

      <div className="animate-fade-rise animate-delay-400 flex w-full justify-center">
        <WorkflowHistoryList />
      </div>
    </EditorialShell>
  );
}
