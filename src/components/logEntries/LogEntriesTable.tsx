import { type ReactElement, useMemo } from 'react';

import type { LogEntry } from '@/api/sdk';
import { DataTable, type DataTableColumn } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LOG_ENTRIES_COPY } from '@/constants/logs';
import { formatDateTime } from '@/utils/formatters';

export type LogEntriesTableProps = {
  readonly entries: readonly LogEntry[];
  readonly isLoading: boolean;
  readonly errorMessage: string | null;
  readonly onRetry: () => void;
  readonly onSelectEntry: (entry: LogEntry) => void;
};

export function LogEntriesTable({
  entries,
  isLoading,
  errorMessage,
  onRetry,
  onSelectEntry,
}: LogEntriesTableProps): ReactElement {
  const columns = useMemo<readonly DataTableColumn<LogEntry>[]>(
    () => [
      {
        key: 'line',
        header: LOG_ENTRIES_COPY.columns.line,
        cellClassName: 'text-ink-subtle font-code whitespace-nowrap tabular-nums',
        render: (entry) => {
          const lineLabel =
            entry.endLineNumber > entry.lineNumber
              ? `${String(entry.lineNumber)}–${String(entry.endLineNumber)}`
              : String(entry.lineNumber);
          return `#${lineLabel}`;
        },
      },
      {
        key: 'timestamp',
        header: LOG_ENTRIES_COPY.columns.timestamp,
        cellClassName: 'text-ink-muted whitespace-nowrap tabular-nums',
        render: (entry) => formatDateTime(entry.timestamp),
      },
      {
        key: 'severity',
        header: LOG_ENTRIES_COPY.columns.severity,
        cellClassName: 'whitespace-nowrap',
        render: (entry) =>
          entry.severity ? (
            <StatusBadge value={entry.severity} />
          ) : (
            <span className="text-ink-subtle">{LOG_ENTRIES_COPY.drawer.notAvailable}</span>
          ),
      },
      {
        key: 'logger',
        header: LOG_ENTRIES_COPY.columns.logger,
        cellClassName: 'text-ink-muted font-code max-w-[160px] truncate',
        render: (entry) => entry.logger ?? LOG_ENTRIES_COPY.drawer.notAvailable,
      },
      {
        key: 'message',
        header: LOG_ENTRIES_COPY.columns.message,
        cellClassName: 'text-ink font-code max-w-md truncate',
        render: (entry) => entry.message || entry.rawContent,
      },
    ],
    [],
  );

  return (
    <DataTable
      columns={columns}
      rows={entries}
      getRowKey={(entry) => entry.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle={LOG_ENTRIES_COPY.emptyTitle}
      emptyDescription={LOG_ENTRIES_COPY.emptyDescription}
      onRowClick={onSelectEntry}
      skeletonRows={8}
    />
  );
}
