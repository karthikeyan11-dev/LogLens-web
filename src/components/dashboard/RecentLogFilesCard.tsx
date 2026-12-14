import { ArrowRight, Upload } from 'lucide-react';
import type { ReactElement } from 'react';

import type { LogFileSummary } from '@/api/sdk';
import { AppButton } from '@/components/common/AppButton';
import { ErrorState } from '@/components/common/ErrorState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { TableSkeleton } from '@/components/common/TableSkeleton';
import { DASHBOARD_COPY } from '@/constants/dashboard';
import { LOG_FILES_COPY } from '@/constants/logs';
import { formatBytes, formatCount, formatDateTime } from '@/utils/formatters';

export type RecentLogFilesCardProps = {
  readonly files: readonly LogFileSummary[];
  readonly isLoading: boolean;
  readonly errorMessage: string | null;
  readonly onRetry: () => void;
  readonly onInspectFile: (fileId: string) => void;
  readonly onViewAllFiles: () => void;
  readonly onOpenUpload: () => void;
};

export function RecentLogFilesCard({
  files,
  isLoading,
  errorMessage,
  onRetry,
  onInspectFile,
  onViewAllFiles,
  onOpenUpload,
}: RecentLogFilesCardProps): ReactElement {
  return (
    <section className="bg-surface border-hairline rounded-xl border">
      <div className="border-hairline flex items-center justify-between border-b px-5 py-4">
        <h2 className="text-ink-subtle text-[11px] font-semibold tracking-wider uppercase">
          {DASHBOARD_COPY.overview.recentFilesTitle}
        </h2>

        <AppButton
          variant="surface"
          size="sm"
          rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
          onClick={onViewAllFiles}
        >
          {DASHBOARD_COPY.overview.viewAllFiles}
        </AppButton>
      </div>

      {isLoading ? (
        <TableSkeleton columns={4} rows={5} showHeader={false} />
      ) : errorMessage ? (
        <ErrorState variant="table" message={errorMessage} onRetry={onRetry} />
      ) : files.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <p className="text-ink text-sm font-semibold">
            {DASHBOARD_COPY.overview.emptyRecentTitle}
          </p>
          <p className="text-ink-muted mt-1 max-w-md text-xs">
            {DASHBOARD_COPY.overview.emptyRecentDescription}
          </p>
          <AppButton
            variant="primary"
            size="sm"
            leftIcon={<Upload className="h-3.5 w-3.5" />}
            onClick={onOpenUpload}
            className="mt-4"
          >
            {DASHBOARD_COPY.topBar.uploadButton}
          </AppButton>
        </div>
      ) : (
        <div className="divide-hairline divide-y">
          {files.map((file, index) => (
            <div
              key={file.id}
              className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="bg-surface-elevated border-hairline text-ink-subtle flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-semibold tabular-nums">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="text-ink truncate text-sm font-semibold">
                      {file.originalFilename}
                    </p>
                    <StatusBadge value={file.processingStatus} />
                  </div>
                  <p className="text-ink-subtle mt-0.5 text-xs tabular-nums">
                    {formatBytes(file.fileSizeBytes)} · {formatCount(file.parsedEntryCount)}{' '}
                    {LOG_FILES_COPY.columns.entries.toLowerCase()} ·{' '}
                    {formatDateTime(file.createdAt)}
                  </p>
                </div>
              </div>

              <AppButton
                variant="surface"
                size="sm"
                onClick={() => {
                  onInspectFile(file.id);
                }}
                className="shrink-0 self-start sm:self-auto"
              >
                {LOG_FILES_COPY.inspectAction}
              </AppButton>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
