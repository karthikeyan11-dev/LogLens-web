import type { ReactElement } from 'react';

import type { AdminMetricsResponseEntries, AdminMetricsResponseUsers } from '@/api/sdk';
import { InfoTooltip } from '@/components/common/InfoTooltip';
import { LoadingIndicator } from '@/components/common/LoadingIndicator';
import { ADMIN_COPY } from '@/constants/admin';
import { COMMON_UI_COPY } from '@/constants/logs';
import { formatCount } from '@/utils/formatters';

export type AdminGovernanceQualityCardProps = {
  readonly users: AdminMetricsResponseUsers | null;
  readonly entries: AdminMetricsResponseEntries | null;
  readonly isLoading: boolean;
};

const toSharePct = (part: number, total: number): number =>
  total > 0 ? Number(((part / total) * 100).toFixed(1)) : 0;

export function AdminGovernanceQualityCard({
  users,
  entries,
  isLoading,
}: AdminGovernanceQualityCardProps): ReactElement {
  const totalUsers = users?.total ?? 0;
  const activeUsers = users?.active ?? 0;
  const deactivatedUsers = users?.deactivated ?? 0;
  const superAdmins = users?.superAdmins ?? 0;
  const standardUsers = Math.max(0, totalUsers - superAdmins);

  const parsedEntries = entries?.totalParsedEntries ?? 0;
  const malformedLines = entries?.totalMalformedLines ?? 0;
  const totalLines = parsedEntries + malformedLines;
  const errorGroups = entries?.totalErrorGroups ?? 0;

  const activePct = toSharePct(activeUsers, totalUsers);
  const inactivePct = toSharePct(deactivatedUsers, totalUsers);
  const standardPct = toSharePct(standardUsers, totalUsers);
  const adminPct = toSharePct(superAdmins, totalUsers);
  const cleanPct = toSharePct(parsedEntries, totalLines);
  const malformedPct = toSharePct(malformedLines, totalLines);

  return (
    <section className="bg-surface border-hairline flex h-full flex-col justify-between rounded-xl border p-6">
      <div className="flex items-center gap-1.5">
        <h2 className="text-ink-subtle text-xs font-semibold tracking-wider uppercase">
          {ADMIN_COPY.overview.charts.governanceTitle}
        </h2>
        <InfoTooltip
          ariaLabel={ADMIN_COPY.overview.charts.governanceHelpAria}
          content={ADMIN_COPY.overview.charts.governanceHelpTooltip}
          align="center"
        />
      </div>

      {isLoading ? (
        <div className="my-12">
          <LoadingIndicator variant="card" label={COMMON_UI_COPY.loadingLabel} />
        </div>
      ) : (
        <div className="my-auto space-y-6 pt-5">
          <div className="space-y-4">
            <p className="text-ink text-sm font-semibold tabular-nums">
              {ADMIN_COPY.overview.charts.userAccountsPrefix} ({formatCount(totalUsers)})
            </p>

            <div className="space-y-2">
              <div className="bg-surface-elevated flex h-3 w-full overflow-hidden rounded-full">
                {activeUsers > 0 ? (
                  <div
                    className="h-full bg-emerald-400"
                    style={{ width: `${String(activePct)}%` }}
                  />
                ) : null}
                {deactivatedUsers > 0 ? (
                  <div
                    className="h-full bg-rose-500"
                    style={{ width: `${String(inactivePct)}%` }}
                  />
                ) : null}
              </div>
              <div className="text-ink-subtle flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  {ADMIN_COPY.overview.charts.activeLabel}:{' '}
                  <strong className="text-ink">{formatCount(activeUsers)}</strong> ({activePct}%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  {ADMIN_COPY.overview.charts.inactiveLabel}:{' '}
                  <strong className="text-ink">{formatCount(deactivatedUsers)}</strong> (
                  {inactivePct}%)
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="bg-surface-elevated flex h-3 w-full overflow-hidden rounded-full">
                {standardUsers > 0 ? (
                  <div className="h-full bg-sky-400" style={{ width: `${String(standardPct)}%` }} />
                ) : null}
                {superAdmins > 0 ? (
                  <div className="h-full bg-amber-400" style={{ width: `${String(adminPct)}%` }} />
                ) : null}
              </div>
              <div className="text-ink-subtle flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-sky-400" />
                  {ADMIN_COPY.overview.charts.standardUsersLabel}:{' '}
                  <strong className="text-ink">{formatCount(standardUsers)}</strong> ({standardPct}
                  %)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  {ADMIN_COPY.overview.charts.superAdminsLabel}:{' '}
                  <strong className="text-ink">{formatCount(superAdmins)}</strong> ({adminPct}%)
                </span>
              </div>
            </div>
          </div>

          <div className="border-hairline space-y-2.5 border-t pt-5">
            <p className="text-ink text-sm font-semibold tabular-nums">
              {ADMIN_COPY.overview.charts.ingestionQualityPrefix} ({formatCount(totalLines)}{' '}
              {ADMIN_COPY.overview.charts.linesUnit})
            </p>
            <div className="bg-surface-elevated flex h-3 w-full overflow-hidden rounded-full">
              {parsedEntries > 0 ? (
                <div className="h-full bg-cyan-400" style={{ width: `${String(cleanPct)}%` }} />
              ) : null}
              {malformedLines > 0 ? (
                <div className="h-full bg-pink-500" style={{ width: `${String(malformedPct)}%` }} />
              ) : null}
            </div>
            <div className="text-ink-subtle flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-cyan-400" />
                {ADMIN_COPY.overview.charts.cleanParsedLabel}:{' '}
                <strong className="text-ink">{formatCount(parsedEntries)}</strong> ({cleanPct}%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-pink-500" />
                {ADMIN_COPY.overview.charts.malformedLabel}:{' '}
                <strong className="text-ink">{formatCount(malformedLines)}</strong> ({malformedPct}
                %)
              </span>
            </div>

            <div className="pt-1.5">
              <span className="border-hairline bg-surface-elevated text-ink-muted inline-flex items-center rounded-md border px-3 py-1 text-xs font-semibold tabular-nums">
                {formatCount(errorGroups)} {ADMIN_COPY.overview.charts.errorGroupsSuffix}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
