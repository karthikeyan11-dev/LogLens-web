import type { ReactElement } from 'react';

import type { AdminMetricsResponseFiles } from '@/api/sdk';
import { InfoTooltip } from '@/components/common/InfoTooltip';
import { LoadingIndicator } from '@/components/common/LoadingIndicator';
import { ADMIN_COPY } from '@/constants/admin';
import { COMMON_UI_COPY } from '@/constants/logs';
import { formatCount } from '@/utils/formatters';

export type AdminFileOutcomesCardProps = {
  readonly files: AdminMetricsResponseFiles | null;
  readonly isLoading: boolean;
};

type OutcomeSegment = {
  readonly key: string;
  readonly label: string;
  readonly count: number;
  readonly pct: number;
  readonly strokeClass: string;
  readonly dotClass: string;
};

const DONUT_RADIUS = 58;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export function AdminFileOutcomesCard({
  files,
  isLoading,
}: AdminFileOutcomesCardProps): ReactElement {
  const total = files?.total ?? 0;
  const completed = files?.completed ?? 0;
  const completedWithErrors = files?.completedWithErrors ?? 0;
  const queued = (files?.pending ?? 0) + (files?.processing ?? 0);
  const failed = files?.failed ?? 0;

  const toPct = (count: number): number =>
    total > 0 ? Number(((count / total) * 100).toFixed(1)) : 0;

  const segments: readonly OutcomeSegment[] = [
    {
      key: 'completed',
      label: ADMIN_COPY.overview.charts.outcomesLabels.completed,
      count: completed,
      pct: toPct(completed),
      strokeClass: 'stroke-badge-success',
      dotClass: 'bg-badge-success',
    },
    {
      key: 'completedWithErrors',
      label: ADMIN_COPY.overview.charts.outcomesLabels.completedWithErrors,
      count: completedWithErrors,
      pct: toPct(completedWithErrors),
      strokeClass: 'stroke-badge-warn',
      dotClass: 'bg-badge-warn',
    },
    {
      key: 'queued',
      label: ADMIN_COPY.overview.charts.outcomesLabels.queued,
      count: queued,
      pct: toPct(queued),
      strokeClass: 'stroke-badge-info',
      dotClass: 'bg-badge-info',
    },
    {
      key: 'failed',
      label: ADMIN_COPY.overview.charts.outcomesLabels.failed,
      count: failed,
      pct: toPct(failed),
      strokeClass: 'stroke-badge-danger',
      dotClass: 'bg-badge-danger',
    },
  ];

  let cumulativeLength = 0;

  return (
    <section className="bg-surface border-hairline flex h-full flex-col justify-between rounded-xl border p-6">
      <div className="flex items-center gap-1.5">
        <h2 className="text-ink-subtle text-xs font-semibold tracking-wider uppercase">
          {ADMIN_COPY.overview.charts.outcomesTitle}
        </h2>
        <InfoTooltip
          ariaLabel={ADMIN_COPY.overview.charts.outcomesHelpAria}
          content={ADMIN_COPY.overview.charts.outcomesHelpTooltip}
          align="center"
        />
      </div>

      {isLoading ? (
        <div className="my-12">
          <LoadingIndicator variant="card" label={COMMON_UI_COPY.loadingLabel} />
        </div>
      ) : (
        <div className="my-auto flex flex-col items-center gap-7 pt-5 sm:flex-row sm:justify-between">
          <div className="relative flex h-48 w-48 shrink-0 items-center justify-center sm:h-56 sm:w-56">
            <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
              <circle
                cx="80"
                cy="80"
                r={DONUT_RADIUS}
                fill="none"
                strokeWidth="18"
                className="stroke-surface-elevated"
              />
              {total > 0
                ? segments.map((segment) => {
                    if (segment.count <= 0) {
                      return null;
                    }
                    const segLength = (segment.count / total) * DONUT_CIRCUMFERENCE;
                    const dashOffset = -cumulativeLength;
                    cumulativeLength += segLength;

                    return (
                      <circle
                        key={segment.key}
                        cx="80"
                        cy="80"
                        r={DONUT_RADIUS}
                        fill="none"
                        strokeWidth="18"
                        strokeDasharray={`${String(segLength)} ${String(DONUT_CIRCUMFERENCE)}`}
                        strokeDashoffset={dashOffset}
                        className={`${segment.strokeClass} opacity-85 transition-opacity duration-150 hover:opacity-100`}
                      />
                    );
                  })
                : null}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-ink text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                {formatCount(total)}
              </span>
              <span className="text-ink-subtle mt-0.5 text-xs font-medium">
                {ADMIN_COPY.overview.charts.outcomesCenterUnit}
              </span>
            </div>
          </div>

          <div className="w-full flex-1 space-y-3">
            {segments.map((segment) => (
              <div
                key={segment.key}
                className="hover:bg-surface-elevated/60 flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors"
              >
                <span className="text-ink-muted inline-flex items-center gap-2.5">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${segment.dotClass}`} />
                  <span>{segment.label}</span>
                </span>
                <span className="text-ink font-semibold tabular-nums">
                  {formatCount(segment.count)}{' '}
                  <span className="text-ink-subtle font-normal">({segment.pct.toFixed(1)}%)</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
