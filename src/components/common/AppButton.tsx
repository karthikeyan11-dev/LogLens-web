import type { ReactElement, ReactNode } from 'react';

export type AppButtonVariant =
  'primary' | 'dark' | 'surface' | 'danger' | 'outline' | 'link' | 'icon';
export type AppButtonSize = 'sm' | 'md' | 'lg';

export type AppButtonProps = {
  readonly type?: 'button' | 'submit' | 'reset';
  readonly variant?: AppButtonVariant;
  readonly size?: AppButtonSize;
  readonly fullWidth?: boolean;
  readonly disabled?: boolean;
  readonly ariaLabel?: string;
  readonly leftIcon?: ReactNode;
  readonly rightIcon?: ReactNode;
  readonly className?: string;
  readonly onClick?: () => void;
  readonly children?: ReactNode;
};

const VARIANT_CLASSES: Record<AppButtonVariant, string> = {
  primary:
    'bg-brand text-brand-ink hover:bg-brand-hover rounded-lg font-semibold disabled:opacity-60',
  dark: 'bg-canvas text-ink hover:bg-brand hover:text-brand-ink rounded-lg font-semibold disabled:opacity-60',
  surface:
    'border border-hairline bg-surface-elevated text-ink hover:bg-surface rounded-lg font-medium disabled:opacity-60',
  danger:
    'border border-badge-danger/40 bg-badge-danger-surface text-badge-danger hover:bg-badge-danger hover:text-brand-ink rounded-lg font-semibold disabled:opacity-60',
  outline:
    'border border-light-hairline bg-light-canvas text-light-ink hover:bg-light-surface rounded-md font-semibold disabled:opacity-60',
  link: 'text-light-ink font-semibold underline underline-offset-4 disabled:opacity-60',
  icon: 'text-light-ink-muted hover:text-light-ink disabled:opacity-60',
};

const SIZE_CLASSES: Record<AppButtonSize, string> = {
  sm: 'h-9 px-3 text-xs',
  md: 'h-11 px-4 text-sm',
  lg: 'h-13 px-6 text-base',
};

export function AppButton({
  type = 'button',
  variant = 'primary',
  size = 'lg',
  fullWidth = false,
  disabled = false,
  ariaLabel,
  leftIcon,
  rightIcon,
  className = '',
  onClick,
  children,
}: AppButtonProps): ReactElement {
  const isInlineVariant = variant === 'link' || variant === 'icon';
  const sizeClass = isInlineVariant ? '' : SIZE_CLASSES[size];
  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${sizeClass} ${widthClass} ${className}`.trim()}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  );
}
