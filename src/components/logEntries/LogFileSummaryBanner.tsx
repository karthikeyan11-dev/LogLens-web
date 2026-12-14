import { ArrowLeft } from 'lucide-react';
import type { ReactElement } from 'react';

import type { LogFileSummary } from '@/api/sdk';
import { AppButton } from '@/components/common/AppButton';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LOG_ENTRIES_COPY, LOG_FILES_COPY } from '@/constants/logs';
import { formatBytes, formatCount, formatDateTime } from '@/utils/formatters';

export type LogFileSummaryBannerProps = {
  readonly file: LogFileSummary;
  readonly onBackToFiles: () => void;
};

export function LogFileSummaryBanner({
  file,
  onBackToFiles,
}: LogFileSummaryBannerProps): ReactElement {
  return (
    <section className="bg-surface border-hairline flex flex-col gap-4 rounded-xl border p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-ink text-base font-bold">{file.originalFilename}</h2>
          <StatusBadge value={file.processingStatus} />
        </div>
        <p className="text-ink-subtle text-xs tabular-nums">
          {formatBytes(file.fileSizeBytes)} · {formatCount(file.parsedEntryCount)}{' '}
          {LOG_FILES_COPY.columns.entries.toLowerCase()} · {formatCount(file.malformedLineCount)}{' '}
          {LOG_FILES_COPY.columns.malformed.toLowerCase()} · {formatDateTime(file.createdAt)}
        </p>
      </div>

      <AppButton
        variant="surface"
        size="sm"
        leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
        onClick={onBackToFiles}
        className="shrink-0 self-start sm:self-auto"
      >
        {LOG_ENTRIES_COPY.backToFilesLabel}
      </AppButton>
    </section>
  );
}
