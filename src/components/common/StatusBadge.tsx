import type { ReactElement } from 'react';

import { ListAllLogEntriesSeverityEnum, LogFileSummaryProcessingStatusEnum } from '@/api/sdk';
import { PROCESSING_STATUS_LABELS, SEVERITY_LABELS } from '@/constants/logs';

export type StatusBadgeVariant = LogFileSummaryProcessingStatusEnum | ListAllLogEntriesSeverityEnum;

export type StatusBadgeProps = {
  readonly value: StatusBadgeVariant;
};

const BADGE_STYLE_MAP: Record<StatusBadgeVariant, { container: string; dot: string }> = {
  [LogFileSummaryProcessingStatusEnum.Completed]: {
    container: 'bg-badge-success-surface text-badge-success border-badge-success/30',
    dot: 'bg-badge-success',
  },
  [LogFileSummaryProcessingStatusEnum.CompletedWithErrors]: {
    container: 'bg-badge-warn-surface text-badge-warn border-badge-warn/30',
    dot: 'bg-badge-warn',
  },
  [LogFileSummaryProcessingStatusEnum.Processing]: {
    container: 'bg-badge-warn-surface text-brand-muted border-brand/40',
    dot: 'bg-brand',
  },
  [LogFileSummaryProcessingStatusEnum.Pending]: {
    container: 'bg-badge-neutral-surface text-badge-neutral border-hairline',
    dot: 'bg-badge-neutral',
  },
  [LogFileSummaryProcessingStatusEnum.Failed]: {
    container: 'bg-badge-danger-surface text-badge-danger border-badge-danger/30',
    dot: 'bg-badge-danger',
  },
  [ListAllLogEntriesSeverityEnum.Fatal]: {
    container: 'bg-badge-danger-surface text-badge-danger border-badge-danger/40',
    dot: 'bg-badge-danger',
  },
  [ListAllLogEntriesSeverityEnum.Error]: {
    container: 'bg-badge-danger-surface text-badge-danger border-badge-danger/30',
    dot: 'bg-badge-danger',
  },
  [ListAllLogEntriesSeverityEnum.Warn]: {
    container: 'bg-badge-warn-surface text-badge-warn border-badge-warn/30',
    dot: 'bg-badge-warn',
  },
  [ListAllLogEntriesSeverityEnum.Info]: {
    container: 'bg-badge-info-surface text-badge-info border-badge-info/30',
    dot: 'bg-badge-info',
  },
  [ListAllLogEntriesSeverityEnum.Debug]: {
    container: 'bg-badge-neutral-surface text-badge-neutral border-hairline',
    dot: 'bg-badge-neutral',
  },
  [ListAllLogEntriesSeverityEnum.Trace]: {
    container: 'bg-badge-neutral-surface text-ink-subtle border-hairline',
    dot: 'bg-ink-subtle',
  },
  [ListAllLogEntriesSeverityEnum.Unknown]: {
    container: 'bg-badge-neutral-surface text-ink-subtle border-hairline',
    dot: 'bg-ink-subtle',
  },
};

const getBadgeLabel = (value: StatusBadgeVariant): string => {
  if (value in PROCESSING_STATUS_LABELS) {
    return PROCESSING_STATUS_LABELS[value as LogFileSummaryProcessingStatusEnum];
  }
  return SEVERITY_LABELS[value as ListAllLogEntriesSeverityEnum];
};

export function StatusBadge({ value }: StatusBadgeProps): ReactElement {
  const styles = BADGE_STYLE_MAP[value];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase ${styles.container}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
      {getBadgeLabel(value)}
    </span>
  );
}
