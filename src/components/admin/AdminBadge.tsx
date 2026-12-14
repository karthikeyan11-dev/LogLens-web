import type { ReactElement } from 'react';

export type AdminBadgeTone = 'success' | 'danger' | 'brand' | 'neutral';

export type AdminBadgeProps = {
  readonly label: string;
  readonly tone: AdminBadgeTone;
  readonly showDot?: boolean;
};

const TONE_CLASSES: Record<AdminBadgeTone, { container: string; dot: string }> = {
  success: {
    container: 'bg-badge-success-surface text-badge-success border-badge-success/30',
    dot: 'bg-badge-success',
  },
  danger: {
    container: 'bg-badge-danger-surface text-badge-danger border-badge-danger/30',
    dot: 'bg-badge-danger',
  },
  brand: {
    container: 'bg-badge-warn-surface text-brand-muted border-brand/40',
    dot: 'bg-brand',
  },
  neutral: {
    container: 'bg-badge-neutral-surface text-badge-neutral border-hairline',
    dot: 'bg-badge-neutral',
  },
};

export function AdminBadge({ label, tone, showDot = false }: AdminBadgeProps): ReactElement {
  const styles = TONE_CLASSES[tone];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${styles.container}`}
    >
      {showDot ? <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} /> : null}
      <span>{label}</span>
    </span>
  );
}
