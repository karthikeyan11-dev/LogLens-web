import { type ReactElement, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';

import { extractApiErrorMessage } from '@/api/client';
import {
  ListAllLogEntriesLimitEnum,
  ListAllLogEntriesSeverityEnum,
  ListAllLogEntriesSortByEnum,
  ListAllLogEntriesSortOrderEnum,
  type LogEntry,
} from '@/api/sdk';
import type { SelectOption } from '@/components/common/AppSelectView';
import type { MalformedFilterValue } from '@/components/logEntries/LogEntriesFilterBar';
import { LogEntriesView } from '@/components/logEntries/LogEntriesView';
import {
  ERROR_GROUPS_DEFAULT_LIMIT,
  LOG_ENTRIES_COPY,
  LOG_ENTRIES_DEFAULT_LIMIT,
  LOG_ENTRIES_LIMIT_VALUES,
  PAGINATION_COPY,
  SEARCH_DEBOUNCE_MS,
  SEVERITY_LABELS,
} from '@/constants/logs';
import { APP_ROUTES } from '@/constants/routes';
import { AppSelectContainer } from '@/containers/common/AppSelectContainer';
import { DateRangePickerContainer } from '@/containers/common/DateRangePickerContainer';
import { useCursorPagination } from '@/hooks/useCursorPagination';
import { useDebouncedCallback } from '@/hooks/useDebounce';
import { useExportLogFileCsvMutation } from '@/hooks/useLogMutations';
import {
  useFileAnalyticsQuery,
  useFileErrorGroupsQuery,
  useInfiniteLogEntryLoggersQuery,
  useInfiniteLogFilesQuery,
  useLogEntriesQuery,
  useLogFileQuery,
} from '@/hooks/useLogQueries';
import { toFromDateIso, toToDateIso } from '@/utils/dateRange';

const SEVERITY_OPTIONS: readonly SelectOption<ListAllLogEntriesSeverityEnum | ''>[] = [
  { value: '', label: LOG_ENTRIES_COPY.severityAllOption },
  ...Object.values(ListAllLogEntriesSeverityEnum).map((item) => ({
    value: item,
    label: SEVERITY_LABELS[item],
  })),
];

const MALFORMED_OPTIONS: readonly SelectOption<MalformedFilterValue>[] = [
  { value: 'all', label: LOG_ENTRIES_COPY.malformedAllOption },
  { value: 'valid', label: LOG_ENTRIES_COPY.validOnlyOption },
  { value: 'malformed', label: LOG_ENTRIES_COPY.malformedOnlyOption },
];

const SORT_BY_OPTIONS: readonly SelectOption<ListAllLogEntriesSortByEnum>[] = Object.values(
  ListAllLogEntriesSortByEnum,
).map((field) => ({
  value: field,
  label: LOG_ENTRIES_COPY.sortLabels[field],
}));

const SORT_ORDER_OPTIONS: readonly SelectOption<ListAllLogEntriesSortOrderEnum>[] = Object.values(
  ListAllLogEntriesSortOrderEnum,
).map((order) => ({
  value: order,
  label: LOG_ENTRIES_COPY.orderLabels[order],
}));

const LIMIT_OPTIONS: readonly SelectOption[] = LOG_ENTRIES_LIMIT_VALUES.map((limitValue) => ({
  value: String(limitValue),
  label: `${String(limitValue)} ${PAGINATION_COPY.limitSuffix}`,
}));

const parseLimitOption = (rawValue: string): ListAllLogEntriesLimitEnum => {
  if (rawValue === String(ListAllLogEntriesLimitEnum.NUMBER_100)) {
    return ListAllLogEntriesLimitEnum.NUMBER_100;
  }
  if (rawValue === String(ListAllLogEntriesLimitEnum.NUMBER_50)) {
    return ListAllLogEntriesLimitEnum.NUMBER_50;
  }
  return ListAllLogEntriesLimitEnum.NUMBER_20;
};

export function LogEntriesContainer(): ReactElement {
  const { fileId } = useParams<{ fileId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialSearch = searchParams.get('search') ?? '';
  const initialSeverity =
    Object.values(ListAllLogEntriesSeverityEnum).find(
      (value) => value === searchParams.get('severity'),
    ) ?? '';
  const defaultSortBy = fileId
    ? ListAllLogEntriesSortByEnum.LineNumber
    : ListAllLogEntriesSortByEnum.Timestamp;
  const defaultSortOrder = fileId
    ? ListAllLogEntriesSortOrderEnum.Asc
    : ListAllLogEntriesSortOrderEnum.Desc;

  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [logger, setLogger] = useState('');
  const [loggerSearch, setLoggerSearch] = useState('');
  const [debouncedLoggerSearch, setDebouncedLoggerSearch] = useState('');
  const [selectedFileId, setSelectedFileId] = useState('');
  const [fileSearch, setFileSearch] = useState('');
  const [debouncedFileSearch, setDebouncedFileSearch] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [severity, setSeverity] = useState<ListAllLogEntriesSeverityEnum | ''>(initialSeverity);
  const [malformedFilter, setMalformedFilter] = useState<MalformedFilterValue>('all');
  const [sortBy, setSortBy] = useState<ListAllLogEntriesSortByEnum>(defaultSortBy);
  const [sortOrder, setSortOrder] = useState<ListAllLogEntriesSortOrderEnum>(defaultSortOrder);
  const [limit, setLimit] = useState<ListAllLogEntriesLimitEnum>(LOG_ENTRIES_DEFAULT_LIMIT);
  const [fingerprint, setFingerprint] = useState<string | null>(null);
  const [errorGroupsPage, setErrorGroupsPage] = useState(1);
  const [selectedEntry, setSelectedEntry] = useState<LogEntry | null>(null);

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

  const fileQuery = useLogFileQuery(fileId ?? '');
  const fileAnalyticsQuery = useFileAnalyticsQuery(fileId ?? '');
  const errorGroupsQuery = useFileErrorGroupsQuery(fileId ?? '', {
    page: errorGroupsPage,
    limit: ERROR_GROUPS_DEFAULT_LIMIT,
  });
  const exportCsvMutation = useExportLogFileCsvMutation();

  const queryParams = useMemo(() => {
    const isMalformed = malformedFilter === 'all' ? undefined : malformedFilter === 'malformed';

    return {
      limit,
      cursor: currentCursor,
      fileId: fileId ? undefined : selectedFileId || undefined,
      search: debouncedSearch.trim() || undefined,
      logger: logger.trim() || undefined,
      severity: severity || undefined,
      fingerprint: fingerprint ?? undefined,
      fromDate: startDate ? toFromDateIso(startDate) : undefined,
      toDate: endDate ? toToDateIso(endDate) : undefined,
      isMalformed,
      sortBy,
      sortOrder,
    };
  }, [
    currentCursor,
    debouncedSearch,
    endDate,
    fileId,
    fingerprint,
    limit,
    logger,
    malformedFilter,
    selectedFileId,
    severity,
    sortBy,
    sortOrder,
    startDate,
  ]);

  const entriesQuery = useLogEntriesQuery(fileId, queryParams);
  const loggersQuery = useInfiniteLogEntryLoggersQuery(fileId, debouncedLoggerSearch);
  const filesFilterQuery = useInfiniteLogFilesQuery(debouncedFileSearch, !fileId);

  const applyDebouncedSearch = useDebouncedCallback((value: string) => {
    setDebouncedSearch(value);
    resetPagination();
  }, SEARCH_DEBOUNCE_MS);

  const applyDebouncedLoggerSearch = useDebouncedCallback((value: string) => {
    setDebouncedLoggerSearch(value);
  }, SEARCH_DEBOUNCE_MS);

  const applyDebouncedFileSearch = useDebouncedCallback((value: string) => {
    setDebouncedFileSearch(value);
  }, SEARCH_DEBOUNCE_MS);

  const fileOptions = useMemo<readonly SelectOption[]>(() => {
    const seenIds = new Set<string>();
    const items: SelectOption[] = [];
    for (const page of filesFilterQuery.data?.pages ?? []) {
      for (const file of page.items) {
        if (!seenIds.has(file.id)) {
          seenIds.add(file.id);
          items.push({ value: file.id, label: file.originalFilename });
        }
      }
    }
    if (debouncedFileSearch.trim()) {
      return items;
    }
    return [{ value: '', label: LOG_ENTRIES_COPY.allFilesOption }, ...items];
  }, [debouncedFileSearch, filesFilterQuery.data?.pages]);

  const selectedFileLabel = useMemo(() => {
    if (!selectedFileId) {
      return LOG_ENTRIES_COPY.allFilesOption;
    }
    return (
      fileOptions.find((option) => option.value === selectedFileId)?.label ??
      LOG_ENTRIES_COPY.allFilesOption
    );
  }, [fileOptions, selectedFileId]);

  const loggerOptions = useMemo<readonly SelectOption[]>(() => {
    const uniqueLoggers = new Set<string>();
    for (const page of loggersQuery.data?.pages ?? []) {
      for (const item of page.loggers) {
        uniqueLoggers.add(item);
      }
    }
    const items = Array.from(uniqueLoggers).map((item) => ({ value: item, label: item }));
    if (debouncedLoggerSearch.trim()) {
      return items;
    }
    return [{ value: '', label: LOG_ENTRIES_COPY.loggerAllOption }, ...items];
  }, [debouncedLoggerSearch, loggersQuery.data?.pages]);

  useEffect(() => {
    const pageInfo = entriesQuery.data?.pageInfo;
    if (pageInfo) {
      syncNextCursor(pageInfo.nextCursor, pageInfo.hasNextPage);
    }
  }, [entriesQuery.data?.pageInfo, syncNextCursor]);

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearch(value);
      applyDebouncedSearch(value);
    },
    [applyDebouncedSearch],
  );

  const handleLoggerSearchChange = useCallback(
    (value: string) => {
      setLoggerSearch(value);
      applyDebouncedLoggerSearch(value);
    },
    [applyDebouncedLoggerSearch],
  );

  const handleLoggerChange = useCallback(
    (value: string) => {
      setLogger(value);
      resetPagination();
    },
    [resetPagination],
  );

  const handleFileSearchChange = useCallback(
    (value: string) => {
      setFileSearch(value);
      applyDebouncedFileSearch(value);
    },
    [applyDebouncedFileSearch],
  );

  const handleFileChange = useCallback(
    (value: string) => {
      setSelectedFileId(value);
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

  const handleSeverityChange = useCallback(
    (value: ListAllLogEntriesSeverityEnum | '') => {
      setSeverity(value);
      resetPagination();
    },
    [resetPagination],
  );

  const handleMalformedFilterChange = useCallback(
    (value: MalformedFilterValue) => {
      setMalformedFilter(value);
      resetPagination();
    },
    [resetPagination],
  );

  const handleSortByChange = useCallback(
    (value: ListAllLogEntriesSortByEnum) => {
      setSortBy(value);
      resetPagination();
    },
    [resetPagination],
  );

  const handleSortOrderChange = useCallback(
    (value: ListAllLogEntriesSortOrderEnum) => {
      setSortOrder(value);
      resetPagination();
    },
    [resetPagination],
  );

  const handleLimitChange = useCallback(
    (rawValue: string) => {
      setLimit(parseLimitOption(rawValue));
      resetPagination();
    },
    [resetPagination],
  );

  const handleResetFilters = useCallback(() => {
    setSearch('');
    setDebouncedSearch('');
    setLogger('');
    setLoggerSearch('');
    setDebouncedLoggerSearch('');
    setSelectedFileId('');
    setFileSearch('');
    setDebouncedFileSearch('');
    setStartDate(null);
    setEndDate(null);
    setSeverity('');
    setMalformedFilter('all');
    setFingerprint(null);
    setSortBy(defaultSortBy);
    setSortOrder(defaultSortOrder);
    resetPagination();
  }, [defaultSortBy, defaultSortOrder, resetPagination]);

  const handleSelectFingerprint = useCallback(
    (nextFingerprint: string) => {
      setFingerprint((prev) => (prev === nextFingerprint ? null : nextFingerprint));
      resetPagination();
    },
    [resetPagination],
  );

  const handleClearFingerprint = useCallback(() => {
    setFingerprint(null);
    resetPagination();
  }, [resetPagination]);

  const handleExportCsv = useCallback(() => {
    if (fileId) {
      exportCsvMutation.mutate(fileId);
    }
  }, [exportCsvMutation, fileId]);

  const handleBackToFiles = useCallback(() => {
    void navigate(APP_ROUTES.dashboardFiles);
  }, [navigate]);

  const handleRetryFile = useCallback(() => {
    void fileQuery.refetch();
  }, [fileQuery]);

  const handleRetryEntries = useCallback(() => {
    void entriesQuery.refetch();
  }, [entriesQuery]);

  const handleRetryAnalytics = useCallback(() => {
    void fileAnalyticsQuery.refetch();
  }, [fileAnalyticsQuery]);

  const handleRetryErrorGroups = useCallback(() => {
    void errorGroupsQuery.refetch();
  }, [errorGroupsQuery]);

  const fileErrorMessage =
    fileId && fileQuery.isError ? extractApiErrorMessage(fileQuery.error) : null;
  const analyticsErrorMessage =
    fileId && fileAnalyticsQuery.isError ? extractApiErrorMessage(fileAnalyticsQuery.error) : null;
  const errorGroupsErrorMessage =
    fileId && errorGroupsQuery.isError ? extractApiErrorMessage(errorGroupsQuery.error) : null;
  const errorMessage = entriesQuery.isError ? extractApiErrorMessage(entriesQuery.error) : null;

  const handleLoadMoreLoggers = useCallback(() => {
    void loggersQuery.fetchNextPage();
  }, [loggersQuery]);

  const handleLoadMoreFiles = useCallback(() => {
    void filesFilterQuery.fetchNextPage();
  }, [filesFilterQuery]);

  const filtersSlot = (
    <>
      {!fileId ? (
        <AppSelectContainer
          value={selectedFileId}
          options={fileOptions}
          ariaLabel={LOG_ENTRIES_COPY.fileFilterAria}
          selectedLabelOverride={selectedFileLabel}
          searchable
          searchValue={fileSearch}
          searchPlaceholder={LOG_ENTRIES_COPY.fileSearchPlaceholder}
          emptySearchLabel={LOG_ENTRIES_COPY.fileEmptySearchLabel}
          hasMore={filesFilterQuery.hasNextPage}
          isLoadingMore={filesFilterQuery.isFetchingNextPage}
          loadingMoreLabel={LOG_ENTRIES_COPY.fileLoadingMoreLabel}
          onChange={handleFileChange}
          onSearchChange={handleFileSearchChange}
          onLoadMore={handleLoadMoreFiles}
        />
      ) : null}
      <AppSelectContainer
        value={logger}
        options={loggerOptions}
        ariaLabel={LOG_ENTRIES_COPY.columns.logger}
        selectedLabelOverride={logger || LOG_ENTRIES_COPY.loggerAllOption}
        searchable
        searchValue={loggerSearch}
        searchPlaceholder={LOG_ENTRIES_COPY.loggerSearchPlaceholder}
        emptySearchLabel={LOG_ENTRIES_COPY.loggerEmptySearchLabel}
        hasMore={loggersQuery.hasNextPage}
        isLoadingMore={loggersQuery.isFetchingNextPage}
        loadingMoreLabel={LOG_ENTRIES_COPY.loggerLoadingMoreLabel}
        onChange={handleLoggerChange}
        onSearchChange={handleLoggerSearchChange}
        onLoadMore={handleLoadMoreLoggers}
      />
      <AppSelectContainer
        value={severity}
        options={SEVERITY_OPTIONS}
        ariaLabel={LOG_ENTRIES_COPY.columns.severity}
        onChange={handleSeverityChange}
      />
      <AppSelectContainer
        value={malformedFilter}
        options={MALFORMED_OPTIONS}
        ariaLabel={LOG_ENTRIES_COPY.malformedAllOption}
        onChange={handleMalformedFilterChange}
      />
      <AppSelectContainer
        value={sortBy}
        options={SORT_BY_OPTIONS}
        ariaLabel={LOG_ENTRIES_COPY.sortLabels[sortBy]}
        onChange={handleSortByChange}
      />
      <AppSelectContainer
        value={sortOrder}
        options={SORT_ORDER_OPTIONS}
        ariaLabel={LOG_ENTRIES_COPY.orderLabels[sortOrder]}
        onChange={handleSortOrderChange}
      />
      <DateRangePickerContainer
        startDate={startDate}
        endDate={endDate}
        onChange={handleDateRangeChange}
      />
    </>
  );

  const limitSlot = (
    <AppSelectContainer
      value={String(limit)}
      options={LIMIT_OPTIONS}
      ariaLabel={PAGINATION_COPY.limitAriaLabel}
      menuPlacement="top"
      menuAlign="left"
      onChange={handleLimitChange}
    />
  );

  return (
    <LogEntriesView
      fileSummary={fileId ? (fileQuery.data ?? null) : null}
      isFileLoading={Boolean(fileId && fileQuery.isLoading)}
      fileErrorMessage={fileErrorMessage}
      isExportingCsv={exportCsvMutation.isPending}
      onExportCsv={handleExportCsv}
      onRetryFile={handleRetryFile}
      analytics={fileId ? (fileAnalyticsQuery.data ?? null) : null}
      isAnalyticsLoading={Boolean(fileId && fileAnalyticsQuery.isLoading)}
      analyticsErrorMessage={analyticsErrorMessage}
      onRetryAnalytics={handleRetryAnalytics}
      errorGroups={fileId ? (errorGroupsQuery.data?.items ?? []) : []}
      errorGroupsTotal={fileId ? (errorGroupsQuery.data?.total ?? 0) : 0}
      errorGroupsPage={errorGroupsPage}
      errorGroupsHasMore={fileId ? (errorGroupsQuery.data?.hasMore ?? false) : false}
      isErrorGroupsLoading={Boolean(fileId && errorGroupsQuery.isLoading)}
      errorGroupsErrorMessage={errorGroupsErrorMessage}
      activeFingerprint={fingerprint}
      onRetryErrorGroups={handleRetryErrorGroups}
      onSelectFingerprint={handleSelectFingerprint}
      onClearFingerprint={handleClearFingerprint}
      onErrorGroupsPrevPage={() => {
        setErrorGroupsPage((prev) => Math.max(1, prev - 1));
      }}
      onErrorGroupsNextPage={() => {
        setErrorGroupsPage((prev) => prev + 1);
      }}
      entries={entriesQuery.data?.items ?? []}
      selectedEntry={selectedEntry}
      search={search}
      filtersSlot={filtersSlot}
      limitSlot={limitSlot}
      pageNumber={currentPage}
      knownPages={knownPages}
      hasPreviousPage={hasPreviousPage}
      hasNextPage={entriesQuery.data?.pageInfo.hasNextPage ?? false}
      isLoading={entriesQuery.isLoading}
      isFetching={entriesQuery.isFetching}
      errorMessage={errorMessage}
      onRetryEntries={handleRetryEntries}
      onSearchChange={handleSearchChange}
      onResetFilters={handleResetFilters}
      onSelectPage={goToPage}
      onPreviousPage={goToPrevious}
      onNextPage={goToNext}
      onSelectEntry={setSelectedEntry}
      onCloseDrawer={() => {
        setSelectedEntry(null);
      }}
      onBackToFiles={handleBackToFiles}
    />
  );
}
