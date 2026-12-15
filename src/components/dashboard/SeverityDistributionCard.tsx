import { Info } from 'lucide-react';
import type { ReactElement } from 'react';

import { ListAllLogEntriesSeverityEnum, type LogAnalyticsResponse } from '@/api/sdk';
import { ErrorState } from '@/components/common/ErrorState';
import { InfoTooltip } from '@/components/common/InfoTooltip';
import { LoadingIndicator } from '@/components/common/LoadingIndicator';
import { DASHBOARD_COPY } from '@/constants/dashboard';
import { COMMON_UI_COPY, SEVERITY_LABELS } from '@/constants/logs';
import { formatCount } from '@/utils/formatters';

export type SeverityDistributionCardProps = {
  readonly analytics: LogAnalyticsResponse | null;
  readonly isLoading: boolean;
  readonly errorMessage: string | null;
  readonly onRetry: () => void;
  readonly onSelectSeverity: (severity: ListAllLogEntriesSeverityEnum) => void;
};

type SeverityRowConfig = {
  readonly key: ListAllLogEntriesSeverityEnum;
  readonly barClass: string;
  readonly dotClass: string;
  readonly count: number;
};

export function SeverityDistributionCard({
  analytics,
  isLoading,
  errorMessage,
  onRetry,
  onSelectSeverity,
}: SeverityDistributionCardProps): ReactElement {
  const counts = analytics?.severityCounts;
  const totalParsed = analytics?.totalParsedEntries ?? 0;
  const malformedCount = analytics?.malformedLineCount ?? 0;
  const totalProcessedLines = totalParsed + malformedCount;
  const cleanParseRate =
    totalProcessedLines > 0 ? ((totalParsed / totalProcessedLines) * 100).toFixed(1) : '100.0';

  const rows: readonly SeverityRowConfig[] = [
    {
      key: ListAllLogEntriesSeverityEnum.Fatal,
      barClass: 'bg-badge-danger',
      dotClass: 'bg-badge-danger',
      count: counts?.fatal ?? 0,
    },
    {
      key: ListAllLogEntriesSeverityEnum.Error,
      barClass: 'bg-brand',
      dotClass: 'bg-brand',
      count: counts?.error ?? 0,
    },
    {
      key: ListAllLogEntriesSeverityEnum.Warn,
      barClass: 'bg-badge-warn',
      dotClass: 'bg-badge-warn',
      count: counts?.warn ?? 0,
    },
    {
      key: ListAllLogEntriesSeverityEnum.Info,
      barClass: 'bg-badge-info',
      dotClass: 'bg-badge-info',
      count: counts?.info ?? 0,
    },
    {
      key: ListAllLogEntriesSeverityEnum.Debug,
      barClass: 'bg-badge-neutral',
      dotClass: 'bg-badge-neutral',
      count: counts?.debug ?? 0,
    },
    {
      key: ListAllLogEntriesSeverityEnum.Trace,
      barClass: 'bg-ink-subtle/60',
      dotClass: 'bg-ink-subtle/60',
      count: counts?.trace ?? 0,
    },
    {
      key: ListAllLogEntriesSeverityEnum.Unknown,
      barClass: 'bg-ink-subtle/35',
      dotClass: 'bg-ink-subtle/35',
      count: counts?.unknown ?? 0,
    },
  ];

  return (
    <section className="bg-surface border-hairline flex flex-col justify-between rounded-xl border p-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <h2 className="text-ink-subtle text-[11px] font-semibold tracking-wider uppercase">
              {DASHBOARD_COPY.overview.severityCard.title}
            </h2>
            <InfoTooltip
              ariaLabel={DASHBOARD_COPY.overview.severityCard.helpAria}
              content={DASHBOARD_COPY.overview.severityCard.helpTooltip}
              align="center"
            />
          </div>
          <span className="border-hairline bg-surface-elevated text-ink-muted rounded-md border px-2.5 py-1 text-xs font-semibold tracking-wider uppercase tabular-nums">
            {cleanParseRate}% {DASHBOARD_COPY.overview.severityCard.cleanBadgeSuffix}
          </span>
        </div>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-ink text-3xl font-bold tracking-tight tabular-nums">
            {formatCount(totalParsed)}
          </span>
          <span className="text-ink-subtle text-xs">
            {DASHBOARD_COPY.overview.severityCard.unitLabel}
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="my-6">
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
      ) : totalParsed === 0 ? (
        <div className="border-hairline my-6 rounded-lg border border-dashed px-4 py-8 text-center">
          <p className="text-ink text-sm font-semibold">
            {DASHBOARD_COPY.overview.severityCard.emptyTitle}
          </p>
          <p className="text-ink-subtle mt-1 text-xs">
            {DASHBOARD_COPY.overview.severityCard.emptyDescription}
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="bg-surface-elevated flex h-2.5 w-full overflow-hidden rounded-full">
            {rows.map((row) => {
              if (row.count === 0) {
                return null;
              }
              const pct = (row.count / totalParsed) * 100;
              return (
                <div
                  key={row.key}
                  className={`${row.barClass} h-full transition-all duration-200`}
                  style={{ width: `${String(pct)}%` }}
                />
              );
            })}
          </div>

          <div className="space-y-1.5">
            {rows.map((row) => {
              const pct = totalParsed > 0 ? Math.round((row.count / totalParsed) * 100) : 0;
              return (
                <button
                  key={row.key}
                  type="button"
                  onClick={() => {
                    onSelectSeverity(row.key);
                  }}
                  className="group hover:bg-surface-elevated/70 flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-1 text-left transition-colors"
                >
                  <span className="flex w-20 shrink-0 items-center gap-2 text-[11px] font-semibold">
                    <span className={`h-2 w-2 rounded-full ${row.dotClass}`} />
                    <span className="text-ink">{SEVERITY_LABELS[row.key]}</span>
                  </span>
                  <div className="bg-surface-elevated h-1.5 flex-1 overflow-hidden rounded-full">
                    <div
                      className={`${row.barClass} h-full rounded-full opacity-45 transition-opacity duration-150 group-hover:opacity-100`}
                      style={{ width: `${String(row.count > 0 ? Math.max(3, pct) : 0)}%` }}
                    />
                  </div>
                  <span className="text-ink-muted w-16 shrink-0 text-right text-[11px] tabular-nums">
                    {formatCount(row.count)}
                  </span>
                  <span className="text-ink-subtle w-9 shrink-0 text-right text-[10px] tabular-nums">
                    {pct}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="border-hairline bg-surface-elevated/70 mt-4 flex items-center gap-2.5 rounded-lg border px-3 py-2.5">
        <Info className="text-brand h-4 w-4 shrink-0" />
        <div className="min-w-0 text-xs">
          <p className="text-ink truncate font-medium tabular-nums">
            {DASHBOARD_COPY.overview.severityCard.malformedPrefix} {formatCount(malformedCount)}
          </p>
          <p className="text-ink-subtle truncate text-[11px]">
            {malformedCount === 0
              ? DASHBOARD_COPY.overview.severityCard.malformedCleanHint
              : DASHBOARD_COPY.overview.severityCard.malformedIssuesHint}
          </p>
        </div>
      </div>
    </section>
  );
}
