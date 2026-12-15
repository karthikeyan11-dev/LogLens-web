import { type ReactElement, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { extractApiErrorMessage } from '@/api/client';
import {
  ListLogFilesSortByEnum,
  ListLogFilesSortOrderEnum,
  ListLogFilesStatusEnum,
  type LogFileSummary,
} from '@/api/sdk';
import type { SelectOption } from '@/components/common/AppSelectView';
import { LogFilesView } from '@/components/logFiles/LogFilesView';
import {
  LOG_FILES_COPY,
  LOG_FILES_DEFAULT_LIMIT,
  PROCESSING_STATUS_LABELS,
  SEARCH_DEBOUNCE_MS,
} from '@/constants/logs';
import { buildFileDetailRoute } from '@/constants/routes';
import { AppSelectContainer } from '@/containers/common/AppSelectContainer';
import { DateRangePickerContainer } from '@/containers/common/DateRangePickerContainer';
import { useCursorPagination } from '@/hooks/useCursorPagination';
import { useDebouncedCallback } from '@/hooks/useDebounce';
import { useDeleteLogFileMutation } from '@/hooks/useLogMutations';
import { useLogFilesQuery } from '@/hooks/useLogQueries';
import { toFromDateIso, toToDateIso } from '@/utils/dateRange';

const STATUS_OPTIONS: readonly SelectOption<ListLogFilesStatusEnum | ''>[] = [
  { value: '', label: LOG_FILES_COPY.statusAllOption },
  ...Object.values(ListLogFilesStatusEnum).map((item) => ({
    value: item,
    label: PROCESSING_STATUS_LABELS[item],
  })),
];

const SORT_BY_OPTIONS: readonly SelectOption<ListLogFilesSortByEnum>[] = Object.values(
  ListLogFilesSortByEnum,
).map((field) => ({
  value: field,
  label: LOG_FILES_COPY.sortLabels[field],
}));

const SORT_ORDER_OPTIONS: readonly SelectOption<ListLogFilesSortOrderEnum>[] = Object.values(
  ListLogFilesSortOrderEnum,
).map((order) => ({
  value: order,
  label: LOG_FILES_COPY.orderLabels[order],
}));

export function LogFilesContainer(): ReactElement {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState<ListLogFilesStatusEnum | ''>('');
  const [sortBy, setSortBy] = useState<ListLogFilesSortByEnum>(ListLogFilesSortByEnum.CreatedAt);
  const [sortOrder, setSortOrder] = useState<ListLogFilesSortOrderEnum>(
    ListLogFilesSortOrderEnum.Desc,
  );
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [fileToDelete, setFileToDelete] = useState<LogFileSummary | null>(null);

  const {
    currentPage,
    currentCursor,
    knownPages,
    hasPreviousPage,
    syncNextCursor,
    goToPage,
    goToPrevious,
    goToNext,
    reset: resetPagination,
  } = useCursorPagination();

  const queryParams = useMemo(
    () => ({
      limit: LOG_FILES_DEFAULT_LIMIT,
      cursor: currentCursor,
      search: debouncedSearch.trim() || undefined,
      status: status || undefined,
      fromDate: startDate ? toFromDateIso(startDate) : undefined,
      toDate: endDate ? toToDateIso(endDate) : undefined,
      sortBy,
      sortOrder,
    }),
    [currentCursor, debouncedSearch, endDate, sortBy, sortOrder, startDate, status],
  );

  const filesQuery = useLogFilesQuery(queryParams);
  const deleteMutation = useDeleteLogFileMutation();

  useEffect(() => {
    const pageInfo = filesQuery.data?.pageInfo;
    if (pageInfo) {
      syncNextCursor(pageInfo.nextCursor, pageInfo.hasNextPage);
    }
  }, [filesQuery.data?.pageInfo, syncNextCursor]);

  const applyDebouncedSearch = useDebouncedCallback((value: string) => {
    setDebouncedSearch(value);
    resetPagination();
  }, SEARCH_DEBOUNCE_MS);

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearch(value);
      applyDebouncedSearch(value);
    },
    [applyDebouncedSearch],
  );

  const handleStatusChange = useCallback(
    (value: ListLogFilesStatusEnum | '') => {
      setStatus(value);
      resetPagination();
    },
    [resetPagination],
  );

  const handleSortByChange = useCallback(
    (value: ListLogFilesSortByEnum) => {
      setSortBy(value);
      resetPagination();
    },
    [resetPagination],
  );

  const handleSortOrderChange = useCallback(
    (value: ListLogFilesSortOrderEnum) => {
      setSortOrder(value);
      resetPagination();
    },
    [resetPagination],
  );

  const handleDateRangeChange = useCallback(
    (nextStart: Date | null, nextEnd: Date | null) => {
      setStartDate(nextStart);
      setEndDate(nextEnd);
      resetPagination();
    },
    [resetPagination],
  );

  const handleInspectFile = useCallback(
    (fileId: string) => {
      void navigate(buildFileDetailRoute(fileId));
    },
    [navigate],
  );

  const handleConfirmDelete = useCallback(
    (fileId: string) => {
      deleteMutation.mutate(fileId, {
        onSuccess: () => {
          setFileToDelete(null);
        },
      });
    },
    [deleteMutation],
  );

  const handleRetry = useCallback(() => {
    void filesQuery.refetch();
  }, [filesQuery]);

  const errorMessage = filesQuery.isError ? extractApiErrorMessage(filesQuery.error) : null;

  const filtersSlot = (
    <>
      <AppSelectContainer
        value={status}
        options={STATUS_OPTIONS}
        ariaLabel={LOG_FILES_COPY.columns.status}
        onChange={handleStatusChange}
      />
      <AppSelectContainer
        value={sortBy}
        options={SORT_BY_OPTIONS}
        ariaLabel={LOG_FILES_COPY.sortLabels[sortBy]}
        onChange={handleSortByChange}
      />
      <AppSelectContainer
        value={sortOrder}
        options={SORT_ORDER_OPTIONS}
        ariaLabel={LOG_FILES_COPY.orderLabels[sortOrder]}
        onChange={handleSortOrderChange}
      />
      <DateRangePickerContainer
        startDate={startDate}
        endDate={endDate}
        onChange={handleDateRangeChange}
      />
    </>
  );

  return (
    <LogFilesView
      files={filesQuery.data?.items ?? []}
      search={search}
      filtersSlot={filtersSlot}
      pageNumber={currentPage}
      knownPages={knownPages}
      hasPreviousPage={hasPreviousPage}
      hasNextPage={filesQuery.data?.pageInfo.hasNextPage ?? false}
      isLoading={filesQuery.isLoading}
      isFetching={filesQuery.isFetching}
      errorMessage={errorMessage}
      fileToDelete={fileToDelete}
      isDeleting={deleteMutation.isPending}
      onRetry={handleRetry}
      onSearchChange={handleSearchChange}
      onSelectPage={goToPage}
      onPreviousPage={goToPrevious}
      onNextPage={goToNext}
      onInspectFile={handleInspectFile}
      onRequestDelete={setFileToDelete}
      onConfirmDelete={handleConfirmDelete}
      onCancelDelete={() => {
        setFileToDelete(null);
      }}
    />
  );
}
