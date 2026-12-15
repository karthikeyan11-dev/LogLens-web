import type { ReactElement } from 'react';

import type { LogAnalyticsResponse } from '@/api/sdk';
import { ErrorState } from '@/components/common/ErrorState';
import { InfoTooltip } from '@/components/common/InfoTooltip';
import { LoadingIndicator } from '@/components/common/LoadingIndicator';
import { DASHBOARD_COPY } from '@/constants/dashboard';
import { COMMON_UI_COPY } from '@/constants/logs';
import { formatCount } from '@/utils/formatters';

export type ActivityTimelineCardProps = {
  readonly analytics: LogAnalyticsResponse | null;
  readonly isLoading: boolean;
  readonly errorMessage: string | null;
  readonly onRetry: () => void;
};

const formatBucketLabel = (iso: string, granularity: 'hour' | 'day'): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return granularity === 'hour'
    ? date.toISOString().slice(11, 16)
    : date.toISOString().slice(5, 10);
};

export function ActivityTimelineCard({
  analytics,
  isLoading,
  errorMessage,
  onRetry,
}: ActivityTimelineCardProps): ReactElement {
  const buckets = analytics?.timeline ?? [];
  const granularity = analytics?.granularity ?? 'hour';
  const maxTotal = buckets.reduce((max, item) => Math.max(max, item.total), 0);
  const peakBucket = buckets.reduce<(typeof buckets)[number] | null>(
    (best, item) => (!best || item.total > best.total ? item : best),
    null,
  );

  const totalParsed = analytics?.totalParsedEntries ?? 0;
  const errorAndFatal =
    (analytics?.severityCounts.error ?? 0) + (analytics?.severityCounts.fatal ?? 0);
  const cleanRate =
    totalParsed > 0 ? (((totalParsed - errorAndFatal) / totalParsed) * 100).toFixed(1) : '100.0';

  return (
    <section className="bg-surface border-hairline flex flex-col justify-between rounded-xl border p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <h2 className="text-ink-subtle text-[11px] font-semibold tracking-wider uppercase">
              {DASHBOARD_COPY.overview.timelineTitle}
            </h2>
            <InfoTooltip
              ariaLabel={DASHBOARD_COPY.overview.timelineHelpAria}
              content={DASHBOARD_COPY.overview.timelineHelpTooltip}
              align="center"
            />
          </div>
          {analytics ? (
            <span className="border-hairline bg-surface-elevated text-ink-muted rounded-md border px-2.5 py-0.5 text-xs font-medium">
              {granularity === 'hour'
                ? DASHBOARD_COPY.overview.timelineHourlyLabel
                : DASHBOARD_COPY.overview.timelineDailyLabel}
            </span>
          ) : null}
        </div>

        {analytics ? (
          <div className="mt-3 flex flex-wrap items-baseline gap-3">
            <span className="text-ink text-4xl font-bold tracking-tight tabular-nums sm:text-5xl">
              {formatCount(totalParsed)}
            </span>
            <span className="text-ink-muted text-sm font-medium tabular-nums sm:text-base">
              {cleanRate}% {DASHBOARD_COPY.overview.timelineCleanRateSuffix}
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
      ) : buckets.length === 0 ? (
        <div className="border-hairline my-6 rounded-lg border border-dashed px-4 py-10 text-center">
          <p className="text-ink text-sm font-medium">
            {DASHBOARD_COPY.overview.timelineEmptyTitle}
          </p>
          <p className="text-ink-subtle mt-1 text-xs">
            {DASHBOARD_COPY.overview.timelineEmptyDescription}
          </p>
        </div>
      ) : (
        <div className="mt-2 space-y-3">
          <div className="overflow-x-auto pt-32 pb-1">
            <div className="flex h-48 min-w-full items-end gap-2.5 sm:h-52 sm:gap-3">
              {buckets.map((bucket, index) => {
                const heightPct =
                  maxTotal > 0 ? Math.max(10, Math.round((bucket.total / maxTotal) * 100)) : 10;
                const errorPct = bucket.total > 0 ? (bucket.error / bucket.total) * 100 : 0;
                const warnPct = bucket.total > 0 ? (bucket.warn / bucket.total) * 100 : 0;
                const infoPct = bucket.total > 0 ? (bucket.info / bucket.total) * 100 : 0;
                const otherPct = Math.max(0, 100 - errorPct - warnPct - infoPct);
                const bucketLabel = formatBucketLabel(bucket.bucket, granularity);
                const tooltipAlignClass =
                  index === 0
                    ? 'left-0'
                    : index === buckets.length - 1
                      ? 'right-0'
                      : 'left-1/2 -translate-x-1/2';

                return (
                  <div
                    key={bucket.bucket}
                    className="group relative flex h-full min-w-9 max-w-14 flex-1 flex-col items-center justify-end gap-2 sm:min-w-10"
                  >
                    <div
                      className={`bg-canvas border-hairline pointer-events-none absolute -top-28 z-20 min-w-44 rounded-xl border px-3 py-2.5 whitespace-nowrap opacity-0 shadow-xl transition-all duration-150 group-hover:-translate-y-0.5 group-hover:opacity-100 ${tooltipAlignClass}`}
                    >
                      <div className="border-hairline mb-1.5 flex items-center justify-between gap-3 border-b pb-1">
                        <span className="text-brand text-xs font-semibold tracking-wider uppercase tabular-nums">
                          {bucketLabel}
                        </span>
                        <span className="text-ink text-xs font-bold tabular-nums">
                          {formatCount(bucket.total)}{' '}
                          {DASHBOARD_COPY.overview.timelineEntriesSuffix}
                        </span>
                      </div>
                      <div className="space-y-1 text-[11px] tabular-nums">
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-ink-muted inline-flex items-center gap-1.5">
                            <span className="bg-brand h-2 w-2 rounded-full" />
                            {DASHBOARD_COPY.overview.timelineLegend.errors}
                          </span>
                          <span className="text-ink font-semibold">
                            {formatCount(bucket.error)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-ink-muted inline-flex items-center gap-1.5">
                            <span className="bg-badge-warn h-2 w-2 rounded-full" />
                            {DASHBOARD_COPY.overview.timelineLegend.warnings}
                          </span>
                          <span className="text-ink font-semibold">{formatCount(bucket.warn)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-ink-muted inline-flex items-center gap-1.5">
                            <span className="bg-badge-info h-2 w-2 rounded-full" />
                            {DASHBOARD_COPY.overview.timelineLegend.info}
                          </span>
                          <span className="text-ink font-semibold">{formatCount(bucket.info)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-ink-muted inline-flex items-center gap-1.5">
                            <span className="bg-ink-subtle/40 h-2 w-2 rounded-full" />
                            {DASHBOARD_COPY.overview.timelineLegend.other}
                          </span>
                          <span className="text-ink font-semibold">
                            {formatCount(bucket.other)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div
                      className="bg-surface-elevated border-hairline/40 group-hover:border-brand/60 relative flex w-full flex-col justify-end overflow-hidden rounded-t-md border transition-all duration-150 group-hover:-translate-y-0.5"
                      style={{ height: `${String(heightPct)}%` }}
                    >
                      <div className="flex h-full w-full flex-col justify-end opacity-45 transition-opacity duration-150 group-hover:opacity-100">
                        {otherPct > 0 ? (
                          <div
                            className="bg-ink-subtle/40 w-full"
                            style={{ height: `${String(otherPct)}%` }}
                          />
                        ) : null}
                        {infoPct > 0 ? (
                          <div
                            className="bg-badge-info w-full"
                            style={{ height: `${String(infoPct)}%` }}
                          />
                        ) : null}
                        {warnPct > 0 ? (
                          <div
                            className="bg-badge-warn w-full"
                            style={{ height: `${String(warnPct)}%` }}
                          />
                        ) : null}
                        {errorPct > 0 ? (
                          <div
                            className="bg-brand w-full"
                            style={{ height: `${String(errorPct)}%` }}
                          />
                        ) : null}
                      </div>
                    </div>

                    <span className="text-ink-subtle group-hover:text-ink text-[10px] tabular-nums transition-colors duration-150">
                      {bucketLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-[11px]">
            <div className="text-ink-subtle flex flex-wrap items-center gap-3.5">
              <span className="inline-flex items-center gap-1.5">
                <span className="bg-brand h-2 w-2 rounded-full" />
                {DASHBOARD_COPY.overview.timelineLegend.errors}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="bg-badge-warn h-2 w-2 rounded-full" />
                {DASHBOARD_COPY.overview.timelineLegend.warnings}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="bg-badge-info h-2 w-2 rounded-full" />
                {DASHBOARD_COPY.overview.timelineLegend.info}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="bg-ink-subtle/40 h-2 w-2 rounded-full" />
                {DASHBOARD_COPY.overview.timelineLegend.other}
              </span>
            </div>

            <div className="text-ink-subtle flex items-center gap-1.5">
              <span>{DASHBOARD_COPY.overview.timelineXAxisLabel}</span>
              <InfoTooltip
                ariaLabel={DASHBOARD_COPY.overview.timelineXAxisHelpAria}
                content={DASHBOARD_COPY.overview.timelineXAxisHelpTooltip}
                align="right"
              />
            </div>
          </div>

          <div className="border-hairline flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-[11px]">
            <div className="text-ink-subtle flex flex-wrap items-center gap-3">
              {peakBucket ? (
                <span className="font-medium tracking-wider uppercase tabular-nums">
                  {DASHBOARD_COPY.overview.timelinePeakPrefix}{' '}
                  {formatBucketLabel(peakBucket.bucket, granularity)} ·{' '}
                  {formatCount(peakBucket.total)} {DASHBOARD_COPY.overview.timelineEntriesSuffix}
                </span>
              ) : null}
            </div>

            <div className="text-ink-subtle flex flex-wrap items-center gap-3 tabular-nums">
              <span>
                {DASHBOARD_COPY.overview.timelineMalformedPrefix}:{' '}
                {formatCount(analytics?.malformedLineCount ?? 0)}
              </span>
              <span>
                {DASHBOARD_COPY.overview.timelineUntimestampedPrefix}:{' '}
                {formatCount(analytics?.untimestampedCount ?? 0)}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
