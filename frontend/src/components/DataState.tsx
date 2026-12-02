import { AlertCircle, Inbox, Loader2, RefreshCw } from 'lucide-react';

export function LoadingState({ message = 'Loading transit data...' }: { message?: string }) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-10 text-center"
    >
      <Loader2 className="h-7 w-7 animate-spin text-[#E83E8C]" aria-hidden="true" />
      <p className="mt-3 text-sm font-medium text-[var(--mm-text-secondary)]">{message}</p>
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load data',
  message,
  onRetry
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-[#D64A4A]/30 bg-[#D64A4A]/5 p-8 text-center"
    >
      <AlertCircle className="h-7 w-7 text-[#D64A4A]" aria-hidden="true" />
      <h3 className="mt-2 text-base font-semibold text-[var(--mm-text)]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[var(--mm-text-secondary)]">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#142238] px-4 py-2 text-sm font-medium text-white hover:bg-[#1e3354] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E83E8C]"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--mm-border)] bg-[var(--mm-surface)] p-10 text-center">
      <Inbox className="h-7 w-7 text-[var(--mm-text-secondary)]" aria-hidden="true" />
      <h3 className="mt-2 text-base font-semibold text-[var(--mm-text)]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[var(--mm-text-secondary)]">{description}</p>
    </div>
  );
}
