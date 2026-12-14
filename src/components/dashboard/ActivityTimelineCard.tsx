import type { ReactElement } from 'react';

import type { LogAnalyticsResponse } from '@/api/sdk';
import { ErrorState } from '@/components/common/ErrorState';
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
  const maxTotal = buckets.reduce((max, item) => Math.max(max, item.total), 0);

  return (
    <section className="bg-surface border-hairline flex flex-col rounded-xl border p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-ink-subtle text-xs font-semibold tracking-wider uppercase">
          {DASHBOARD_COPY.overview.timelineTitle}
        </h2>
        {analytics ? (
          <span className="border-hairline bg-surface-elevated text-ink-muted rounded-md border px-2 py-0.5 text-[11px] font-medium">
            {analytics.granularity === 'hour'
              ? DASHBOARD_COPY.overview.timelineHourlyLabel
              : DASHBOARD_COPY.overview.timelineDailyLabel}
          </span>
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
      ) : buckets.length === 0 ? (
        <div className="border-hairline rounded-lg border border-dashed px-4 py-8 text-center">
          <p className="text-ink text-sm font-medium">
            {DASHBOARD_COPY.overview.timelineEmptyTitle}
          </p>
          <p className="text-ink-subtle mt-1 text-xs">
            {DASHBOARD_COPY.overview.timelineEmptyDescription}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="overflow-x-auto pb-1">
            <div className="flex h-36 min-w-max items-end gap-2">
              {buckets.map((bucket) => {
                const heightPct =
                  maxTotal > 0 ? Math.max(8, Math.round((bucket.total / maxTotal) * 100)) : 8;
                const errorPct = bucket.total > 0 ? (bucket.error / bucket.total) * 100 : 0;
                const warnPct = bucket.total > 0 ? (bucket.warn / bucket.total) * 100 : 0;
                const infoPct = bucket.total > 0 ? (bucket.info / bucket.total) * 100 : 0;
                const otherPct = Math.max(0, 100 - errorPct - warnPct - infoPct);

                return (
                  <div
                    key={bucket.bucket}
                    className="flex h-full w-9 shrink-0 flex-col items-center justify-end gap-1.5"
                    title={`${bucket.bucket} · ${formatCount(bucket.total)}`}
                  >
                    <div
                      className="bg-surface-elevated flex w-full flex-col justify-end overflow-hidden rounded-t-md"
                      style={{ height: `${String(heightPct)}%` }}
                    >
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
                          className="bg-badge-danger w-full"
                          style={{ height: `${String(errorPct)}%` }}
                        />
                      ) : null}
                    </div>
                    <span className="text-ink-subtle text-[10px] tabular-nums">
                      {formatBucketLabel(bucket.bucket, analytics?.granularity ?? 'hour')}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="text-ink-subtle flex flex-wrap items-center gap-4 text-[11px]">
            <span className="inline-flex items-center gap-1.5">
              <span className="bg-badge-danger h-2 w-2 rounded-full" />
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
        </div>
      )}
    </section>
  );
}
