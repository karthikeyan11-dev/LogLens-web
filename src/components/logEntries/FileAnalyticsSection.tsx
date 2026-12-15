import { Info } from 'lucide-react';
import type { ReactElement } from 'react';

import type { LogAnalyticsResponse } from '@/api/sdk';
import { ErrorState } from '@/components/common/ErrorState';
import { InfoTooltip } from '@/components/common/InfoTooltip';
import { LoadingIndicator } from '@/components/common/LoadingIndicator';
import { ActivityTimelineCard } from '@/components/dashboard/ActivityTimelineCard';
import { DASHBOARD_COPY } from '@/constants/dashboard';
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
  readonly dotClass: string;
};

const SEVERITY_ROWS: readonly SeverityRow[] = [
  { key: 'fatal', label: 'FATAL', barClass: 'bg-badge-danger', dotClass: 'bg-badge-danger' },
  { key: 'error', label: 'ERROR', barClass: 'bg-brand', dotClass: 'bg-brand' },
  { key: 'warn', label: 'WARN', barClass: 'bg-badge-warn', dotClass: 'bg-badge-warn' },
  { key: 'info', label: 'INFO', barClass: 'bg-badge-info', dotClass: 'bg-badge-info' },
  { key: 'debug', label: 'DEBUG', barClass: 'bg-badge-neutral', dotClass: 'bg-badge-neutral' },
  { key: 'trace', label: 'TRACE', barClass: 'bg-ink-subtle/60', dotClass: 'bg-ink-subtle/60' },
  { key: 'unknown', label: 'UNKNOWN', barClass: 'bg-ink-subtle/35', dotClass: 'bg-ink-subtle/35' },
];

export function FileAnalyticsSection({
  analytics,
  isLoading,
  errorMessage,
  onRetry,
}: FileAnalyticsSectionProps): ReactElement {
  const counts = analytics?.severityCounts;
  const totalParsed = analytics?.totalParsedEntries ?? 0;
  const malformedCount = analytics?.malformedLineCount ?? 0;
  const totalProcessedLines = totalParsed + malformedCount;
  const cleanParseRate =
    totalProcessedLines > 0 ? ((totalParsed / totalProcessedLines) * 100).toFixed(1) : '100.0';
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
      <section className="bg-surface border-hairline flex flex-col justify-between rounded-xl border p-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <h2 className="text-ink-subtle text-[11px] font-semibold tracking-wider uppercase">
                {LOG_ENTRIES_COPY.analytics.severityTitle}
              </h2>
              <InfoTooltip
                ariaLabel={LOG_ENTRIES_COPY.analytics.severityHelpAria}
                content={LOG_ENTRIES_COPY.analytics.severityHelpTooltip}
                align="center"
              />
            </div>

            {analytics ? (
              <span className="border-hairline bg-surface-elevated text-ink-muted rounded-md border px-2.5 py-1 text-xs font-semibold tracking-wider uppercase tabular-nums">
                {cleanParseRate}% {DASHBOARD_COPY.overview.severityCard.cleanBadgeSuffix}
              </span>
            ) : null}
          </div>

          {analytics ? (
            <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
              <span className="text-ink text-4xl font-bold tracking-tight tabular-nums sm:text-5xl">
                {formatCount(totalParsed)}
              </span>
              <span className="text-ink-subtle text-xs sm:text-sm">
                {DASHBOARD_COPY.overview.severityCard.unitLabel}
              </span>
            </div>
          ) : null}
        </div>

        {isLoading ? (
          <div className="my-8">
            <LoadingIndicator variant="card" label={COMMON_UI_COPY.loadingLabel} />
          </div>
        ) : errorMessage ? (
          <div className="my-4">
            <ErrorState
              variant="banner"
              title={COMMON_UI_COPY.errorTitle}
              message={errorMessage}
              onRetry={onRetry}
            />
          </div>
        ) : counts ? (
          <div className="mt-4 space-y-3.5">
            {totalEvents > 0 ? (
              <div className="bg-surface-elevated flex h-2.5 w-full overflow-hidden rounded-full">
                {SEVERITY_ROWS.map((row) => {
                  const count = counts[row.key];
                  if (count === 0) {
                    return null;
                  }
                  const pct = (count / totalEvents) * 100;
                  return (
                    <div
                      key={row.key}
                      className={`${row.barClass} h-full`}
                      style={{ width: `${String(pct)}%` }}
                    />
                  );
                })}
              </div>
            ) : null}

            <div className="space-y-2.5">
              {SEVERITY_ROWS.map((row) => {
                const count = counts[row.key];
                const pct = totalEvents > 0 ? Math.round((count / totalEvents) * 100) : 0;
                return (
                  <div key={row.key} className="group flex items-center gap-3 text-xs">
                    <span className="flex w-20 shrink-0 items-center gap-2 text-[11px] font-semibold">
                      <span className={`h-2 w-2 rounded-full ${row.dotClass}`} />
                      <span className="text-ink">{row.label}</span>
                    </span>
                    <div className="bg-surface-elevated h-2 flex-1 overflow-hidden rounded-full">
                      <div
                        className={`h-full rounded-full opacity-45 transition-opacity duration-150 group-hover:opacity-100 ${row.barClass}`}
                        style={{ width: `${String(count > 0 ? Math.max(3, pct) : 0)}%` }}
                      />
                    </div>
                    <span className="text-ink-muted w-20 shrink-0 text-right tabular-nums">
                      {formatCount(count)} ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {analytics ? (
          <div className="border-hairline bg-surface-elevated/70 mt-4 flex flex-wrap items-center justify-between gap-2.5 rounded-lg border px-3 py-2.5 text-xs">
            <div className="flex items-center gap-2">
              <Info className="text-brand h-4 w-4 shrink-0" />
              <span className="text-ink font-medium tabular-nums">
                {LOG_ENTRIES_COPY.analytics.parsedPrefix}{' '}
                {formatCount(analytics.totalParsedEntries)}
              </span>
            </div>
            <div className="text-ink-subtle flex flex-wrap items-center gap-3 text-[11px] tabular-nums">
              <span>
                {LOG_ENTRIES_COPY.analytics.malformedPrefix} {formatCount(malformedCount)}
              </span>
              <span>
                {LOG_ENTRIES_COPY.analytics.untimestampedPrefix}{' '}
                {formatCount(analytics.untimestampedCount)}
              </span>
            </div>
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
