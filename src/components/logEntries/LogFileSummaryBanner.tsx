import { ArrowLeft, Download } from 'lucide-react';
import type { ReactElement } from 'react';

import type { LogFileSummary } from '@/api/sdk';
import { AppButton } from '@/components/common/AppButton';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LOG_ENTRIES_COPY, LOG_FILES_COPY } from '@/constants/logs';
import { formatBytes, formatCount, formatDateTime } from '@/utils/formatters';

export type LogFileSummaryBannerProps = {
  readonly file: LogFileSummary;
  readonly isExportingCsv: boolean;
  readonly onExportCsv: () => void;
  readonly onBackToFiles: () => void;
};

export function LogFileSummaryBanner({
  file,
  isExportingCsv,
  onExportCsv,
  onBackToFiles,
}: LogFileSummaryBannerProps): ReactElement {
  return (
    <section className="bg-surface border-hairline flex flex-col gap-4 rounded-xl border p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-ink truncate text-base font-bold">{file.originalFilename}</h2>
          <StatusBadge value={file.processingStatus} />
        </div>
        <p className="text-ink-subtle text-xs tabular-nums">
          {formatBytes(file.fileSizeBytes)} · {formatCount(file.parsedEntryCount)}{' '}
          {LOG_FILES_COPY.columns.entries.toLowerCase()} · {formatCount(file.malformedLineCount)}{' '}
          {LOG_FILES_COPY.columns.malformed.toLowerCase()} · {formatDateTime(file.createdAt)}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
        <AppButton
          variant="primary"
          size="sm"
          leftIcon={<Download className="h-3.5 w-3.5" />}
          disabled={isExportingCsv}
          onClick={onExportCsv}
          className="shrink-0"
        >
          {isExportingCsv ? LOG_ENTRIES_COPY.exportingCsvLabel : LOG_ENTRIES_COPY.exportCsvLabel}
        </AppButton>

        <AppButton
          variant="surface"
          size="sm"
          leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
          onClick={onBackToFiles}
          className="shrink-0"
        >
          {LOG_ENTRIES_COPY.backToFilesLabel}
        </AppButton>
      </div>
    </section>
  );
}
