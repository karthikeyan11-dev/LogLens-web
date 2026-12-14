import type { ReactElement } from 'react';

import type { LogAnalyticsResponse } from '@/api/sdk';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingIndicator } from '@/components/common/LoadingIndicator';
import { ActivityTimelineCard } from '@/components/dashboard/ActivityTimelineCard';
import { COMMON_UI_COPY, LOG_ENTRIES_COPY } from '@/constants/logs';
import { formatCount } from '@/utils/formatters';

export type FileAnalyticsSectionProps = {
  readonly analytics: LogAnalyticsResponse | null;
  readonly isLoading: boolean;
  readonly errorMessage: string | null;
  readonly onRetry: () => void;
};

type SeverityRow = {
  readonly key: keyof LogAnalyticsResponse['severityCounts'];
  readonly label: string;
  readonly barClass: string;
};

const SEVERITY_ROWS: readonly SeverityRow[] = [
  { key: 'fatal', label: 'FATAL', barClass: 'bg-badge-danger' },
  { key: 'error', label: 'ERROR', barClass: 'bg-badge-danger' },
  { key: 'warn', label: 'WARN', barClass: 'bg-badge-warn' },
  { key: 'info', label: 'INFO', barClass: 'bg-badge-info' },
  { key: 'debug', label: 'DEBUG', barClass: 'bg-badge-neutral' },
  { key: 'trace', label: 'TRACE', barClass: 'bg-badge-neutral' },
  { key: 'unknown', label: 'UNKNOWN', barClass: 'bg-ink-subtle/40' },
];

export function FileAnalyticsSection({
  analytics,
  isLoading,
  errorMessage,
  onRetry,
}: FileAnalyticsSectionProps): ReactElement {
  const counts = analytics?.severityCounts;
  const totalEvents = counts
    ? counts.fatal +
      counts.error +
      counts.warn +
      counts.info +
      counts.debug +
      counts.trace +
      counts.unknown
    : 0;

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <section className="bg-surface border-hairline flex flex-col rounded-xl border p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-ink-subtle text-xs font-semibold tracking-wider uppercase">
            {LOG_ENTRIES_COPY.analytics.severityTitle}
          </h2>
          {analytics ? (
            <div className="text-ink-subtle flex flex-wrap items-center gap-3 text-[11px] tabular-nums">
              <span>
                {LOG_ENTRIES_COPY.analytics.parsedPrefix}{' '}
                {formatCount(analytics.totalParsedEntries)}
              </span>
              <span>
                {LOG_ENTRIES_COPY.analytics.malformedPrefix}{' '}
                {formatCount(analytics.malformedLineCount)}
              </span>
              <span>
                {LOG_ENTRIES_COPY.analytics.untimestampedPrefix}{' '}
                {formatCount(analytics.untimestampedCount)}
              </span>
            </div>
          ) : null}
        </div>

        {isLoading ? (
          <LoadingIndicator variant="card" label={COMMON_UI_COPY.loadingLabel} />
        ) : errorMessage ? (
          <ErrorState
            variant="banner"
            title={COMMON_UI_COPY.errorTitle}
            message={errorMessage}
            onRetry={onRetry}
          />
        ) : counts ? (
          <div className="space-y-2.5">
            {SEVERITY_ROWS.map((row) => {
              const count = counts[row.key];
              const pct = totalEvents > 0 ? Math.round((count / totalEvents) * 100) : 0;
              return (
                <div key={row.key} className="flex items-center gap-3 text-xs">
                  <span className="text-ink-muted w-16 shrink-0 font-mono text-[11px]">
                    {row.label}
                  </span>
                  <div className="bg-surface-elevated h-2 flex-1 overflow-hidden rounded-full">
                    <div
                      className={`h-full rounded-full ${row.barClass}`}
                      style={{ width: `${String(pct)}%` }}
                    />
                  </div>
                  <span className="text-ink w-20 shrink-0 text-right tabular-nums">
                    {formatCount(count)} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        ) : null}
      </section>

      <ActivityTimelineCard
        analytics={analytics}
        isLoading={isLoading}
        errorMessage={errorMessage}
        onRetry={onRetry}
      />
    </div>
  );
}
