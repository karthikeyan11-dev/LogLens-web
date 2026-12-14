import { ArrowRight, FileText, HardDrive, ScrollText, UserCheck, Users } from 'lucide-react';
import type { ReactElement } from 'react';

import type { AdminMetricsResponse } from '@/api/sdk';
import { AppButton } from '@/components/common/AppButton';
import { ErrorState } from '@/components/common/ErrorState';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { ADMIN_COPY } from '@/constants/admin';
import { formatBytes, formatCount } from '@/utils/formatters';

export type AdminOverviewViewProps = {
  readonly metrics: AdminMetricsResponse | null;
  readonly isLoading: boolean;
  readonly errorMessage: string | null;
  readonly onRetry: () => void;
  readonly onManageUsers: () => void;
};

export function AdminOverviewView({
  metrics,
  isLoading,
  errorMessage,
  onRetry,
  onManageUsers,
}: AdminOverviewViewProps): ReactElement {
  const usersTotal = metrics?.users.total ?? 0;
  const usersActive = metrics?.users.active ?? 0;
  const usersDeactivated = metrics?.users.deactivated ?? 0;
  const usersSuperAdmins = metrics?.users.superAdmins ?? 0;
  const activeRate = usersTotal > 0 ? Math.round((usersActive / usersTotal) * 100) : 0;

  const filesTotal = metrics?.files.total ?? 0;
  const filesQueued = (metrics?.files.pending ?? 0) + (metrics?.files.processing ?? 0);
  const filesCompleted = metrics?.files.completed ?? 0;
  const filesTotalSizeBytes = metrics?.files.totalSizeBytes ?? 0;

  const entriesParsed = metrics?.entries.totalParsedEntries ?? 0;
  const entriesMalformed = metrics?.entries.totalMalformedLines ?? 0;
  const entriesErrorGroups = metrics?.entries.totalErrorGroups ?? 0;

  return (
    <div className="space-y-6">
      {errorMessage ? <ErrorState variant="card" message={errorMessage} onRetry={onRetry} /> : null}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label={ADMIN_COPY.overview.metrics.totalUsersLabel}
          value={formatCount(usersTotal)}
          hint={`${formatCount(usersActive)} active · ${formatCount(usersDeactivated)} inactive · ${formatCount(usersSuperAdmins)} admins`}
          icon={<Users className="h-4 w-4" />}
          isLoading={isLoading}
        />
        <MetricCard
          label={ADMIN_COPY.overview.metrics.activeAccountsLabel}
          value={formatCount(usersActive)}
          hint={`${String(activeRate)}% active · ${formatCount(usersDeactivated)} deactivated`}
          icon={<UserCheck className="h-4 w-4" />}
          isLoading={isLoading}
        />
        <MetricCard
          label={ADMIN_COPY.overview.metrics.totalFilesLabel}
          value={formatCount(filesTotal)}
          hint={`${formatCount(filesCompleted)} completed · ${formatCount(filesQueued)} queued · ${formatBytes(filesTotalSizeBytes)}`}
          icon={<FileText className="h-4 w-4" />}
          isLoading={isLoading}
        />
        <MetricCard
          label={ADMIN_COPY.overview.metrics.parsedEntriesLabel}
          value={formatCount(entriesParsed)}
          hint={`${formatCount(entriesMalformed)} malformed · ${formatCount(entriesErrorGroups)} error groups`}
          icon={<ScrollText className="h-4 w-4" />}
          isLoading={isLoading}
        />
      </section>

      <section className="bg-surface border-hairline rounded-xl border p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-ink-subtle text-[11px] font-semibold tracking-wider uppercase">
              {ADMIN_COPY.overview.processingHealthTitle}
            </h2>
            <p className="text-ink-muted mt-1 text-xs">
              {ADMIN_COPY.overview.processingHealthSubtitle}
            </p>
          </div>

          <AppButton
            variant="surface"
            size="sm"
            rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
            onClick={onManageUsers}
          >
            {ADMIN_COPY.overview.manageUsersAction}
          </AppButton>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="border-hairline bg-surface-elevated rounded-lg border p-3.5">
            <p className="text-ink-subtle text-[11px] font-medium">
              {ADMIN_COPY.overview.statuses.completed}
            </p>
            <p className="text-badge-success mt-1.5 text-lg font-bold tabular-nums">
              {isLoading ? '—' : formatCount(filesCompleted)}
            </p>
          </div>
          <div className="border-hairline bg-surface-elevated rounded-lg border p-3.5">
            <p className="text-ink-subtle text-[11px] font-medium">
              {ADMIN_COPY.overview.statuses.completedWithErrors}
            </p>
            <p className="text-badge-warn mt-1.5 text-lg font-bold tabular-nums">
              {isLoading ? '—' : formatCount(metrics?.files.completedWithErrors ?? 0)}
            </p>
          </div>
          <div className="border-hairline bg-surface-elevated rounded-lg border p-3.5">
            <p className="text-ink-subtle text-[11px] font-medium">
              {ADMIN_COPY.overview.statuses.pending}
            </p>
            <p className="text-ink mt-1.5 text-lg font-bold tabular-nums">
              {isLoading ? '—' : formatCount(metrics?.files.pending ?? 0)}
            </p>
          </div>
          <div className="border-hairline bg-surface-elevated rounded-lg border p-3.5">
            <p className="text-ink-subtle text-[11px] font-medium">
              {ADMIN_COPY.overview.statuses.processing}
            </p>
            <p className="text-brand-muted mt-1.5 text-lg font-bold tabular-nums">
              {isLoading ? '—' : formatCount(metrics?.files.processing ?? 0)}
            </p>
          </div>
          <div className="border-hairline bg-surface-elevated rounded-lg border p-3.5">
            <p className="text-ink-subtle text-[11px] font-medium">
              {ADMIN_COPY.overview.statuses.failed}
            </p>
            <p className="text-badge-danger mt-1.5 text-lg font-bold tabular-nums">
              {isLoading ? '—' : formatCount(metrics?.files.failed ?? 0)}
            </p>
          </div>
          <div className="border-hairline bg-surface-elevated rounded-lg border p-3.5">
            <div className="text-ink-subtle flex items-center gap-1.5 text-[11px] font-medium">
              <HardDrive className="h-3.5 w-3.5" />
              <span>{ADMIN_COPY.overview.storageLabel}</span>
            </div>
            <p className="text-ink mt-1.5 text-lg font-bold tabular-nums">
              {isLoading ? '—' : formatBytes(filesTotalSizeBytes)}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
