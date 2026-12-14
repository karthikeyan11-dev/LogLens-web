import { Loader2 } from 'lucide-react';
import type { ReactElement } from 'react';

import { COMMON_UI_COPY } from '@/constants/logs';

export type LoadingIndicatorVariant = 'inline' | 'block' | 'card';

export type LoadingIndicatorProps = {
  readonly variant?: LoadingIndicatorVariant;
  readonly label?: string;
};

const VARIANT_CLASSES: Record<LoadingIndicatorVariant, string> = {
  inline: 'inline-flex items-center gap-2 text-xs text-ink-muted',
  block: 'flex items-center justify-center gap-2.5 py-8 text-xs text-ink-muted',
  card: 'bg-surface border-hairline flex items-center gap-2.5 rounded-xl border px-5 py-4 text-xs text-ink-muted',
};

export function LoadingIndicator({
  variant = 'block',
  label = COMMON_UI_COPY.loadingLabel,
}: LoadingIndicatorProps): ReactElement {
  return (
    <div role="status" aria-live="polite" className={VARIANT_CLASSES[variant]}>
      <Loader2 className="text-brand h-4 w-4 shrink-0" />
      <span>{label}</span>
    </div>
  );
}
