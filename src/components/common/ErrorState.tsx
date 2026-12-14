import { AlertTriangle, RotateCcw } from 'lucide-react';
import type { ReactElement } from 'react';

import { AppButton } from '@/components/common/AppButton';
import { COMMON_UI_COPY } from '@/constants/logs';

export type ErrorStateVariant = 'table' | 'card' | 'banner';

export type ErrorStateProps = {
  readonly variant?: ErrorStateVariant;
  readonly title?: string;
  readonly message: string;
  readonly onRetry?: (() => void) | undefined;
};

export function ErrorState({
  variant = 'table',
  title = COMMON_UI_COPY.errorTitle,
  message,
  onRetry,
}: ErrorStateProps): ReactElement {
  if (variant === 'banner') {
    return (
      <div
        role="alert"
        className="border-badge-danger/30 bg-badge-danger-surface flex flex-col gap-3 rounded-xl border px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="text-badge-danger mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="text-ink text-xs font-semibold">{title}</p>
            <p className="text-ink-muted mt-0.5 text-xs">{message}</p>
          </div>
        </div>

        {onRetry ? (
          <AppButton
            variant="surface"
            size="sm"
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={onRetry}
            className="shrink-0 self-start sm:self-auto"
          >
            {COMMON_UI_COPY.retryLabel}
          </AppButton>
        ) : null}
      </div>
    );
  }

  const containerClass =
    variant === 'card'
      ? 'bg-surface border-hairline flex flex-col items-center justify-center rounded-xl border px-6 py-10 text-center'
      : 'flex flex-1 flex-col items-center justify-center px-6 py-12 text-center';

  return (
    <div role="alert" className={containerClass}>
      <span className="border-badge-danger/30 bg-badge-danger-surface text-badge-danger flex h-9 w-9 items-center justify-center rounded-lg border">
        <AlertTriangle className="h-4 w-4" />
      </span>
      <p className="text-ink mt-3 text-sm font-semibold">{title}</p>
      <p className="text-ink-muted mt-1 max-w-md text-xs">{message}</p>
      {onRetry ? (
        <AppButton
          variant="surface"
          size="sm"
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          onClick={onRetry}
          className="mt-4"
        >
          {COMMON_UI_COPY.retryLabel}
        </AppButton>
      ) : null}
    </div>
  );
}
