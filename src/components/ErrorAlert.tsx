interface ErrorAlertProps {
  message: string;
}

/** Displays a clear editorial red alert banner for validation, abort, or supplier failures. */
export function ErrorAlert({ message }: ErrorAlertProps) {
  return (
    <div
      role="alert"
      className="animate-fade-rise flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/95 px-6 py-4 text-left text-red-900 shadow-sm"
    >
      <span
        aria-hidden="true"
        className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white"
      >
        !
      </span>
      <div>
        <p className="text-sm font-semibold text-red-950">Search Error</p>
        <p className="mt-0.5 text-sm text-red-800">{message}</p>
      </div>
    </div>
  );
}
