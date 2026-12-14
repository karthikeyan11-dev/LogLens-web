import { Trash2 } from 'lucide-react';
import { type ReactElement, useMemo } from 'react';

import type { LogFileSummary } from '@/api/sdk';
import { AppButton } from '@/components/common/AppButton';
import { DataTable, type DataTableColumn } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LOG_FILES_COPY } from '@/constants/logs';
import { formatBytes, formatCount, formatDateTime } from '@/utils/formatters';

export type LogFilesTableProps = {
  readonly files: readonly LogFileSummary[];
  readonly isLoading: boolean;
  readonly errorMessage: string | null;
  readonly onRetry: () => void;
  readonly onInspectFile: (fileId: string) => void;
  readonly onRequestDelete: (file: LogFileSummary) => void;
};

export function LogFilesTable({
  files,
  isLoading,
  errorMessage,
  onRetry,
  onInspectFile,
  onRequestDelete,
}: LogFilesTableProps): ReactElement {
  const columns = useMemo<readonly DataTableColumn<LogFileSummary>[]>(
    () => [
      {
        key: 'filename',
        header: LOG_FILES_COPY.columns.filename,
        cellClassName: 'text-ink font-semibold',
        render: (file) => file.originalFilename,
      },
      {
        key: 'status',
        header: LOG_FILES_COPY.columns.status,
        render: (file) => <StatusBadge value={file.processingStatus} />,
      },
      {
        key: 'size',
        header: LOG_FILES_COPY.columns.size,
        cellClassName: 'text-ink-muted tabular-nums',
        render: (file) => formatBytes(file.fileSizeBytes),
      },
      {
        key: 'entries',
        header: LOG_FILES_COPY.columns.entries,
        cellClassName: 'text-ink tabular-nums',
        render: (file) => formatCount(file.parsedEntryCount),
      },
      {
        key: 'malformed',
        header: LOG_FILES_COPY.columns.malformed,
        cellClassName: 'text-ink-muted tabular-nums',
        render: (file) => formatCount(file.malformedLineCount),
      },
      {
        key: 'uploadedAt',
        header: LOG_FILES_COPY.columns.uploadedAt,
        cellClassName: 'text-ink-subtle tabular-nums',
        render: (file) => formatDateTime(file.createdAt),
      },
      {
        key: 'actions',
        header: LOG_FILES_COPY.columns.actions,
        align: 'right',
        render: (file) => (
          <div className="flex items-center justify-end gap-2">
            <AppButton
              variant="surface"
              size="sm"
              onClick={() => {
                onInspectFile(file.id);
              }}
              className="border-brand/35!"
            >
              {LOG_FILES_COPY.inspectAction}
            </AppButton>
            <AppButton
              variant="icon"
              ariaLabel={`${LOG_FILES_COPY.deleteAction} ${file.originalFilename}`}
              onClick={() => {
                onRequestDelete(file);
              }}
              className="text-ink-subtle hover:bg-badge-danger-surface/60 hover:text-badge-danger! rounded-md p-1.5 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </AppButton>
          </div>
        ),
      },
    ],
    [onInspectFile, onRequestDelete],
  );

  return (
    <DataTable
      columns={columns}
      rows={files}
      getRowKey={(file) => file.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle={LOG_FILES_COPY.emptyTitle}
      emptyDescription={LOG_FILES_COPY.emptyDescription}
    />
  );
}
