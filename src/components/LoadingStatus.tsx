/** Minimalist editorial loading progress indicator during Temporal workflow execution. */
export function LoadingStatus() {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center gap-5 py-2">
      <div className="h-1 w-full max-w-[400px] overflow-hidden rounded-full bg-black/10">
        <div className="animate-loading-sweep h-full w-2/5 rounded-full bg-black" />
      </div>
      <p className="text-center text-[14px] font-medium italic text-[#0f172a]/70">
        Orchestrating Supplier A &amp; Supplier B via Temporal workflows...
      </p>
    </div>
  );
}
