import { ArrowLeft, ArrowRight, Filter } from 'lucide-react';
import type { ReactElement } from 'react';

import type { ErrorGroup } from '@/api/sdk';
import { AppButton } from '@/components/common/AppButton';
import { DataTable, type DataTableColumn } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LOG_ENTRIES_COPY, PAGINATION_COPY } from '@/constants/logs';
import { formatCount, formatDateTime } from '@/utils/formatters';

export type ErrorGroupsCardProps = {
  readonly groups: readonly ErrorGroup[];
  readonly total: number;
  readonly page: number;
  readonly hasMore: boolean;
  readonly activeFingerprint: string | null;
  readonly isLoading: boolean;
  readonly errorMessage: string | null;
  readonly onRetry: () => void;
  readonly onSelectFingerprint: (fingerprint: string) => void;
  readonly onPreviousPage: () => void;
  readonly onNextPage: () => void;
};

export function ErrorGroupsCard({
  groups,
  total,
  page,
  hasMore,
  activeFingerprint,
  isLoading,
  errorMessage,
  onRetry,
  onSelectFingerprint,
  onPreviousPage,
  onNextPage,
}: ErrorGroupsCardProps): ReactElement {
  const columns: readonly DataTableColumn<ErrorGroup>[] = [
    {
      key: 'severity',
      header: LOG_ENTRIES_COPY.analytics.errorGroupColumns.severity,
      cellClassName: 'w-28',
      render: (group) => <StatusBadge value={group.severity} />,
    },
    {
      key: 'occurrences',
      header: LOG_ENTRIES_COPY.analytics.errorGroupColumns.occurrences,
      headerClassName: 'text-right',
      cellClassName: 'text-right font-semibold text-ink tabular-nums w-24',
      render: (group) => formatCount(group.occurrenceCount),
    },
    {
      key: 'pattern',
      header: LOG_ENTRIES_COPY.analytics.errorGroupColumns.pattern,
      cellClassName: 'max-w-md',
      render: (group) => (
        <div className="space-y-0.5">
          <p className="text-ink truncate font-mono text-xs">{group.normalizedMessage}</p>
          <p className="text-ink-subtle truncate text-[11px]">{group.sampleRawMessage}</p>
        </div>
      ),
    },
    {
      key: 'lastSeen',
      header: LOG_ENTRIES_COPY.analytics.errorGroupColumns.lastSeen,
      cellClassName: 'text-ink-subtle text-xs tabular-nums whitespace-nowrap',
      render: (group) =>
        group.lastSeenAt ? formatDateTime(group.lastSeenAt) : LOG_ENTRIES_COPY.drawer.notAvailable,
    },
    {
      key: 'action',
      header: LOG_ENTRIES_COPY.analytics.errorGroupColumns.action,
      headerClassName: 'text-right',
      cellClassName: 'text-right whitespace-nowrap',
      render: (group) => {
        const isActive = activeFingerprint === group.fingerprint;
        return (
          <AppButton
            variant={isActive ? 'primary' : 'surface'}
            size="sm"
            leftIcon={<Filter className="h-3.5 w-3.5" />}
            onClick={() => {
              onSelectFingerprint(group.fingerprint);
            }}
          >
            {isActive
              ? LOG_ENTRIES_COPY.analytics.activeGroupAction
              : LOG_ENTRIES_COPY.analytics.filterGroupAction}
          </AppButton>
        );
      },
    },
  ];

  return (
    <section className="bg-surface border-hairline flex flex-col rounded-xl border">
      <div className="border-hairline flex flex-col gap-2 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-ink text-sm font-semibold">
            {LOG_ENTRIES_COPY.analytics.errorGroupsTitle}
          </h2>
          <p className="text-ink-subtle text-xs">
            {LOG_ENTRIES_COPY.analytics.errorGroupsSubtitle}
          </p>
        </div>

        {total > 0 ? (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <AppButton
              variant="surface"
              size="sm"
              leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
              disabled={page <= 1}
              onClick={onPreviousPage}
            >
              {PAGINATION_COPY.previousLabel}
            </AppButton>
            <span className="text-ink-subtle px-1 text-xs tabular-nums">
              {PAGINATION_COPY.pagePrefix} {page}
            </span>
            <AppButton
              variant="surface"
              size="sm"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              disabled={!hasMore}
              onClick={onNextPage}
            >
              {PAGINATION_COPY.nextLabel}
            </AppButton>
          </div>
        ) : null}
      </div>

      <DataTable
        rows={groups}
        columns={columns}
        getRowKey={(group) => group.id}
        isLoading={isLoading}
        errorMessage={errorMessage}
        onRetry={onRetry}
        skeletonRows={3}
        emptyTitle={LOG_ENTRIES_COPY.analytics.errorGroupsEmptyTitle}
        emptyDescription={LOG_ENTRIES_COPY.analytics.errorGroupsEmptyDescription}
      />
    </section>
  );
}
