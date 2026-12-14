import type { ReactElement, ReactNode } from 'react';

export type MetricCardProps = {
  readonly label: string;
  readonly value: string;
  readonly hint: string;
  readonly icon: ReactNode;
  readonly isLoading?: boolean;
  readonly square?: boolean;
};

export function MetricCard({
  label,
  value,
  hint,
  icon,
  isLoading = false,
  square = false,
}: MetricCardProps): ReactElement {
  return (
    <article
      className={`bg-surface border-hairline flex flex-col justify-between rounded-xl border p-4 sm:p-5 ${
        square ? 'min-h-[140px] sm:aspect-square' : ''
      }`.trim()}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-ink-subtle text-[11px] font-semibold tracking-wider uppercase">
          {label}
        </span>
        <span className="text-ink-subtle">{icon}</span>
      </div>

      {isLoading ? (
        <div role="status" aria-busy="true" className="mt-4 space-y-2.5">
          <div className="bg-surface-elevated h-8 w-20 rounded-md" />
          <div className="bg-surface-elevated h-3 w-36 rounded" />
        </div>
      ) : (
        <>
          <p className="text-ink mt-4 text-4xl font-bold tracking-tight tabular-nums sm:text-5xl">
            {value}
          </p>
          <p className="text-ink-subtle mt-1.5 text-xs">{hint}</p>
        </>
      )}
    </article>
  );
}
