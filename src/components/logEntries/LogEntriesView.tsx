import type { ReactElement, ReactNode } from 'react';

import type { LogEntry, LogFileSummary } from '@/api/sdk';
import { CursorPaginationBar } from '@/components/common/CursorPaginationBar';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingIndicator } from '@/components/common/LoadingIndicator';
import { LogEntriesFilterBar } from '@/components/logEntries/LogEntriesFilterBar';
import { LogEntriesTable } from '@/components/logEntries/LogEntriesTable';
import { LogEntryDetailDrawer } from '@/components/logEntries/LogEntryDetailDrawer';
import { LogFileSummaryBanner } from '@/components/logEntries/LogFileSummaryBanner';
import { COMMON_UI_COPY } from '@/constants/logs';

export type LogEntriesViewProps = {
  readonly fileSummary: LogFileSummary | null;
  readonly isFileLoading: boolean;
  readonly fileErrorMessage: string | null;
  readonly onRetryFile: () => void;
  readonly entries: readonly LogEntry[];
  readonly selectedEntry: LogEntry | null;
  readonly search: string;
  readonly filtersSlot: ReactNode;
  readonly limitSlot?: ReactNode;
  readonly pageNumber: number;
  readonly knownPages: number;
  readonly hasPreviousPage: boolean;
  readonly hasNextPage: boolean;
  readonly isLoading: boolean;
  readonly isFetching: boolean;
  readonly errorMessage: string | null;
  readonly onRetryEntries: () => void;
  readonly onSearchChange: (value: string) => void;
  readonly onResetFilters: () => void;
  readonly onSelectPage: (page: number) => void;
  readonly onPreviousPage: () => void;
  readonly onNextPage: () => void;
  readonly onSelectEntry: (entry: LogEntry) => void;
  readonly onCloseDrawer: () => void;
  readonly onBackToFiles: () => void;
};

export function LogEntriesView({
  fileSummary,
  isFileLoading,
  fileErrorMessage,
  onRetryFile,
  entries,
  selectedEntry,
  search,
  filtersSlot,
  limitSlot,
  pageNumber,
  knownPages,
  hasPreviousPage,
  hasNextPage,
  isLoading,
  isFetching,
  errorMessage,
  onRetryEntries,
  onSearchChange,
  onResetFilters,
  onSelectPage,
  onPreviousPage,
  onNextPage,
  onSelectEntry,
  onCloseDrawer,
  onBackToFiles,
}: LogEntriesViewProps): ReactElement {
  return (
    <div className="flex flex-1 flex-col space-y-5">
      {isFileLoading ? (
        <LoadingIndicator variant="card" label={COMMON_UI_COPY.loadingFileSummaryLabel} />
      ) : fileErrorMessage ? (
        <ErrorState
          variant="banner"
          title={COMMON_UI_COPY.fileErrorTitle}
          message={fileErrorMessage}
          onRetry={onRetryFile}
        />
      ) : fileSummary ? (
        <LogFileSummaryBanner file={fileSummary} onBackToFiles={onBackToFiles} />
      ) : null}

      <section className="bg-surface border-hairline flex flex-1 flex-col rounded-xl border">
        <LogEntriesFilterBar
          search={search}
          filtersSlot={filtersSlot}
          onSearchChange={onSearchChange}
          onResetFilters={onResetFilters}
        />

        <LogEntriesTable
          entries={entries}
          isLoading={isLoading}
          errorMessage={errorMessage}
          onRetry={onRetryEntries}
          onSelectEntry={onSelectEntry}
        />

        <CursorPaginationBar
          itemCount={entries.length}
          pageNumber={pageNumber}
          knownPages={knownPages}
          hasPreviousPage={hasPreviousPage}
          hasNextPage={hasNextPage}
          isFetching={isFetching}
          limitSlot={limitSlot}
          onSelectPage={onSelectPage}
          onPreviousPage={onPreviousPage}
          onNextPage={onNextPage}
        />
      </section>

      {selectedEntry ? (
        <LogEntryDetailDrawer entry={selectedEntry} onClose={onCloseDrawer} />
      ) : null}
    </div>
  );
}
