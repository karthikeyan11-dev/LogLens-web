import { X } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';

import type { ErrorGroup, LogAnalyticsResponse, LogEntry, LogFileSummary } from '@/api/sdk';
import { AppButton } from '@/components/common/AppButton';
import { CursorPaginationBar } from '@/components/common/CursorPaginationBar';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingIndicator } from '@/components/common/LoadingIndicator';
import { ErrorGroupsCard } from '@/components/logEntries/ErrorGroupsCard';
import { FileAnalyticsSection } from '@/components/logEntries/FileAnalyticsSection';
import { LogEntriesFilterBar } from '@/components/logEntries/LogEntriesFilterBar';
import { LogEntriesTable } from '@/components/logEntries/LogEntriesTable';
import { LogEntryDetailDrawer } from '@/components/logEntries/LogEntryDetailDrawer';
import { LogFileSummaryBanner } from '@/components/logEntries/LogFileSummaryBanner';
import { COMMON_UI_COPY, LOG_ENTRIES_COPY } from '@/constants/logs';

export type LogEntriesViewProps = {
  readonly fileSummary: LogFileSummary | null;
  readonly isFileLoading: boolean;
  readonly fileErrorMessage: string | null;
  readonly isExportingCsv: boolean;
  readonly onExportCsv: () => void;
  readonly onRetryFile: () => void;
  readonly analytics: LogAnalyticsResponse | null;
  readonly isAnalyticsLoading: boolean;
  readonly analyticsErrorMessage: string | null;
  readonly onRetryAnalytics: () => void;
  readonly errorGroups: readonly ErrorGroup[];
  readonly errorGroupsTotal: number;
  readonly errorGroupsPage: number;
  readonly errorGroupsHasMore: boolean;
  readonly isErrorGroupsLoading: boolean;
  readonly errorGroupsErrorMessage: string | null;
  readonly activeFingerprint: string | null;
  readonly onRetryErrorGroups: () => void;
  readonly onSelectFingerprint: (fingerprint: string) => void;
  readonly onClearFingerprint: () => void;
  readonly onErrorGroupsPrevPage: () => void;
  readonly onErrorGroupsNextPage: () => void;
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
  isExportingCsv,
  onExportCsv,
  onRetryFile,
  analytics,
  isAnalyticsLoading,
  analyticsErrorMessage,
  onRetryAnalytics,
  errorGroups,
  errorGroupsTotal,
  errorGroupsPage,
  errorGroupsHasMore,
  isErrorGroupsLoading,
  errorGroupsErrorMessage,
  activeFingerprint,
  onRetryErrorGroups,
  onSelectFingerprint,
  onClearFingerprint,
  onErrorGroupsPrevPage,
  onErrorGroupsNextPage,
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
        <>
          <LogFileSummaryBanner
            file={fileSummary}
            isExportingCsv={isExportingCsv}
            onExportCsv={onExportCsv}
            onBackToFiles={onBackToFiles}
          />
          <FileAnalyticsSection
            analytics={analytics}
            isLoading={isAnalyticsLoading}
            errorMessage={analyticsErrorMessage}
            onRetry={onRetryAnalytics}
          />
          <ErrorGroupsCard
            groups={errorGroups}
            total={errorGroupsTotal}
            page={errorGroupsPage}
            hasMore={errorGroupsHasMore}
            activeFingerprint={activeFingerprint}
            isLoading={isErrorGroupsLoading}
            errorMessage={errorGroupsErrorMessage}
            onRetry={onRetryErrorGroups}
            onSelectFingerprint={onSelectFingerprint}
            onPreviousPage={onErrorGroupsPrevPage}
            onNextPage={onErrorGroupsNextPage}
          />
        </>
      ) : null}

      <section className="bg-surface border-hairline flex flex-1 flex-col rounded-xl border">
        <LogEntriesFilterBar
          search={search}
          filtersSlot={filtersSlot}
          onSearchChange={onSearchChange}
          onResetFilters={onResetFilters}
        />

        {activeFingerprint ? (
          <div className="border-hairline bg-surface-elevated/50 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-xs">
            <span className="text-ink-muted font-mono">
              {LOG_ENTRIES_COPY.fingerprintFilterLabel}: {activeFingerprint.slice(0, 12)}...
            </span>
            <AppButton
              variant="surface"
              size="sm"
              leftIcon={<X className="h-3.5 w-3.5" />}
              onClick={onClearFingerprint}
            >
              {LOG_ENTRIES_COPY.clearFingerprintLabel}
            </AppButton>
          </div>
        ) : null}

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
