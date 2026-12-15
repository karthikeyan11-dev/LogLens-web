import { ArrowLeft, ChevronLeft } from 'lucide-react';
import type { ReactElement } from 'react';

export type BackButtonVariant = 'circle' | 'inline';

export type BackButtonProps = {
  readonly variant?: BackButtonVariant;
  readonly label?: string;
  readonly ariaLabel?: string;
  readonly disabled?: boolean;
  readonly onClick: () => void;
};

export function BackButton({
  variant = 'circle',
  label,
  ariaLabel,
  disabled = false,
  onClick,
}: BackButtonProps): ReactElement {
  if (variant === 'circle') {
    return (
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel ?? label}
        onClick={onClick}
        className="border-light-hairline bg-light-canvas text-light-ink hover:bg-light-surface flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-60"
      >
        <ArrowLeft className="h-4 w-4" />
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="text-light-ink-muted hover:text-light-ink inline-flex cursor-pointer items-center gap-1 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60"
    >
      <ChevronLeft className="h-4 w-4" />
      {label ? <span>{label}</span> : null}
    </button>
  );
}
