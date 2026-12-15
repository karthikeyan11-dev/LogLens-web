import type { ReactElement, ReactNode } from 'react';

import type { LogFileSummary } from '@/api/sdk';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { CursorPaginationBar } from '@/components/common/CursorPaginationBar';
import { LogFilesTable } from '@/components/logFiles/LogFilesTable';
import { LogFilesToolbar } from '@/components/logFiles/LogFilesToolbar';
import { LOG_FILES_COPY } from '@/constants/logs';

export type LogFilesViewProps = {
  readonly files: readonly LogFileSummary[];
  readonly search: string;
  readonly filtersSlot: ReactNode;
  readonly pageNumber: number;
  readonly knownPages: number;
  readonly hasPreviousPage: boolean;
  readonly hasNextPage: boolean;
  readonly isLoading: boolean;
  readonly isFetching: boolean;
  readonly errorMessage: string | null;
  readonly fileToDelete: LogFileSummary | null;
  readonly isDeleting: boolean;
  readonly onRetry: () => void;
  readonly onSearchChange: (value: string) => void;
  readonly onSelectPage: (page: number) => void;
  readonly onPreviousPage: () => void;
  readonly onNextPage: () => void;
  readonly onInspectFile: (fileId: string) => void;
  readonly onRequestDelete: (file: LogFileSummary) => void;
  readonly onConfirmDelete: (fileId: string) => void;
  readonly onCancelDelete: () => void;
};

export function LogFilesView({
  files,
  search,
  filtersSlot,
  pageNumber,
  knownPages,
  hasPreviousPage,
  hasNextPage,
  isLoading,
  isFetching,
  errorMessage,
  fileToDelete,
  isDeleting,
  onRetry,
  onSearchChange,
  onSelectPage,
  onPreviousPage,
  onNextPage,
  onInspectFile,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
}: LogFilesViewProps): ReactElement {
  return (
    <section className="bg-surface border-hairline flex flex-1 flex-col rounded-xl border">
      <LogFilesToolbar search={search} onSearchChange={onSearchChange} filtersSlot={filtersSlot} />

      <LogFilesTable
        files={files}
        isLoading={isLoading}
        errorMessage={errorMessage}
        onRetry={onRetry}
        onInspectFile={onInspectFile}
        onRequestDelete={onRequestDelete}
      />

      <CursorPaginationBar
        itemCount={files.length}
        pageNumber={pageNumber}
        knownPages={knownPages}
        hasPreviousPage={hasPreviousPage}
        hasNextPage={hasNextPage}
        isFetching={isFetching}
        onSelectPage={onSelectPage}
        onPreviousPage={onPreviousPage}
        onNextPage={onNextPage}
      />

      {fileToDelete ? (
        <ConfirmDialog
          title={`${LOG_FILES_COPY.deleteModalTitle}: ${fileToDelete.originalFilename}`}
          message={LOG_FILES_COPY.deleteModalMessage}
          confirmLabel={LOG_FILES_COPY.deleteConfirmLabel}
          cancelLabel={LOG_FILES_COPY.deleteCancelLabel}
          isSubmitting={isDeleting}
          onConfirm={() => {
            onConfirmDelete(fileToDelete.id);
          }}
          onCancel={onCancelDelete}
        />
      ) : null}
    </section>
  );
}
