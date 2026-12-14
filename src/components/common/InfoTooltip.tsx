import { Info } from 'lucide-react';
import type { ReactElement } from 'react';

export type InfoTooltipProps = {
  readonly content: string;
  readonly ariaLabel: string;
  readonly align?: 'left' | 'right' | 'center';
};

export function InfoTooltip({
  content,
  ariaLabel,
  align = 'right',
}: InfoTooltipProps): ReactElement {
  const positionClass =
    align === 'center'
      ? '-left-24 sm:left-0'
      : align === 'left'
        ? 'right-0 xl:right-auto xl:left-0'
        : 'right-0';

  return (
    <div className="group relative inline-flex items-center">
      <button
        type="button"
        aria-label={ariaLabel}
        className="text-ink-subtle hover:text-ink focus-visible:text-ink inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full focus:outline-none"
      >
        <Info className="h-4 w-4" />
      </button>

      <div
        role="tooltip"
        className={`bg-surface-elevated border-hairline text-ink pointer-events-none invisible absolute top-full z-30 mt-2.5 w-64 max-w-[calc(100vw-2rem)] rounded-xl border px-4 py-3 text-sm leading-relaxed opacity-0 shadow-xl transition-opacity duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 sm:w-80 ${positionClass}`}
      >
        {content}
      </div>
    </div>
  );
}
