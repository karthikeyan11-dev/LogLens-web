import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import {
  ListAllLogEntriesSeverityEnum,
  ListAllLogEntriesSortByEnum,
  ListAllLogEntriesSortOrderEnum,
  LogEntrySeverityEnum,
  LogFileSummaryProcessingStatusEnum,
} from '@/api/sdk';
import {
  DATE_RANGE_COPY,
  ERROR_GROUPS_DEFAULT_LIMIT,
  LOG_ENTRIES_COPY,
  PAGINATION_COPY,
  SEARCH_DEBOUNCE_MS,
  SEVERITY_LABELS,
} from '@/constants/logs';
import { APP_ROUTES } from '@/constants/routes';
import { LogEntriesContainer } from '@/containers/logEntries/LogEntriesContainer';
import * as useLogMutationsModule from '@/hooks/useLogMutations';
import * as useLogQueriesModule from '@/hooks/useLogQueries';
import { toDayKey, toFromDateIso, toToDateIso } from '@/utils/dateRange';

jest.mock('@/hooks/useLogQueries');
jest.mock('@/hooks/useLogMutations');

describe('LogEntriesContainer', () => {
  const refetchEntries = jest.fn();
  const refetchFile = jest.fn();
  const refetchAnalytics = jest.fn();
  const refetchErrorGroups = jest.fn();
  const fetchNextLoggersPage = jest.fn();
  const fetchNextFilesPage = jest.fn();
  const exportCsvMutate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useLogQueriesModule.useInfiniteLogFilesQuery).mockReturnValue({
      data: {
        pages: [
          {
            items: [{ id: 'f1', originalFilename: 'api.log' }],
            pageInfo: { limit: 15, nextCursor: 'fc-2', hasNextPage: true },
          },
          {
            items: [{ id: 'f1', originalFilename: 'api.log' }],
            pageInfo: { limit: 15, nextCursor: null, hasNextPage: false },
          },
        ],
      },
      hasNextPage: true,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextFilesPage,
    } as never);
    jest.mocked(useLogMutationsModule.useExportLogFileCsvMutation).mockReturnValue({
      isPending: false,
      mutate: exportCsvMutate,
    } as never);
    jest.mocked(useLogQueriesModule.useFileAnalyticsQuery).mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      refetch: refetchAnalytics,
      data: undefined,
    } as never);
    jest.mocked(useLogQueriesModule.useFileErrorGroupsQuery).mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      refetch: refetchErrorGroups,
      data: undefined,
    } as never);
    jest.mocked(useLogQueriesModule.useFileAnalyticsQuery).mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      refetch: refetchAnalytics,
      data: {
        totalParsedEntries: 1,
        malformedLineCount: 0,
        untimestampedCount: 0,
        severityCounts: {
          fatal: 0,
          error: 1,
          warn: 0,
          info: 0,
          debug: 0,
          trace: 0,
          unknown: 0,
        },
        timeline: [
          {
            bucket: '2026-12-13T10:00:00Z',
            total: 1,
            fatal: 0,
            error: 1,
            warn: 0,
            info: 0,
            debug: 0,
            trace: 0,
            unknown: 0,
          },
        ],
      },
    } as never);
    jest.mocked(useLogQueriesModule.useFileErrorGroupsQuery).mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      refetch: refetchErrorGroups,
      data: {
        items: [
          {
            id: 'eg-1',
            logFileId: 'f1',
            fingerprint: 'fp-123',
            normalizedMessage: 'Database deadlock on shard <num>',
            severity: LogEntrySeverityEnum.Error,
            occurrenceCount: 5,
            firstSeenAt: '2026-12-13T10:00:00Z',
            lastSeenAt: '2026-12-13T10:05:00Z',
            sampleLineNumber: 42,
            sampleRawContent: 'ERROR Database deadlock on shard 2',
          },
        ],
        page: 1,
        limit: ERROR_GROUPS_DEFAULT_LIMIT,
        total: 10,
        hasMore: true,
      },
    } as never);
    jest.mocked(useLogQueriesModule.useLogFileQuery).mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      refetch: refetchFile,
      data: undefined,
    } as never);
    jest.mocked(useLogQueriesModule.useInfiniteLogEntryLoggersQuery).mockReturnValue({
      data: {
        pages: [{ loggers: ['billing', 'nginx'], page: 1, limit: 15, total: 20, hasMore: true }],
      },
      hasNextPage: true,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextLoggersPage,
    } as never);
    jest.mocked(useLogQueriesModule.useLogEntriesQuery).mockReturnValue({
      isLoading: false,
      isFetching: false,
      isError: false,
      error: null,
      refetch: refetchEntries,
      data: {
        items: [
          {
            id: 'e1',
            logFileId: 'f1',
            lineNumber: 42,
            endLineNumber: 43,
            timestamp: '2026-12-13T10:00:00Z',
            severity: LogEntrySeverityEnum.Error,
            rawSeverity: 'ERROR',
            message: 'Database deadlock on shard 2',
            rawContent: '2026-12-13T10:00:00Z ERROR Database deadlock on shard 2',
            logger: 'billing',
            thread: 'main',
            normalizedMessage: 'Database deadlock on shard 2',
            fingerprint: 'fp-123',
            isMalformed: false,
            parseErrorReason: null,
            createdAt: '2026-12-13T10:00:01Z',
          },
        ],
        pageInfo: { limit: 20, nextCursor: 'next-entry-cursor', hasNextPage: true },
      },
    } as never);
  });

  it('renders log entries, filters, paginates, opens/closes drawer, and resets filters', () => {
    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardEntries]}>
        <Routes>
          <Route path={APP_ROUTES.dashboardEntries} element={<LogEntriesContainer />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Database deadlock on shard 2')).toBeTruthy();

    fireEvent.click(screen.getByText('Database deadlock on shard 2'));
    expect(screen.getByText(LOG_ENTRIES_COPY.drawer.title)).toBeTruthy();
    fireEvent.click(screen.getByLabelText(LOG_ENTRIES_COPY.drawer.closeAria));
    expect(screen.queryByText(LOG_ENTRIES_COPY.drawer.title)).toBeNull();

    // Pagination forward, backward, and direct page jump
    fireEvent.click(screen.getByText(PAGINATION_COPY.nextLabel));
    expect(useLogQueriesModule.useLogEntriesQuery).toHaveBeenLastCalledWith(
      undefined,
      expect.objectContaining({ cursor: 'next-entry-cursor' }),
    );
    fireEvent.click(screen.getByRole('button', { name: `${PAGINATION_COPY.pageAriaPrefix} 1` }));
    expect(useLogQueriesModule.useLogEntriesQuery).toHaveBeenLastCalledWith(
      undefined,
      expect.objectContaining({ cursor: undefined }),
    );
    fireEvent.click(screen.getByRole('button', { name: `${PAGINATION_COPY.pageAriaPrefix} 2` }));
    expect(useLogQueriesModule.useLogEntriesQuery).toHaveBeenLastCalledWith(
      undefined,
      expect.objectContaining({ cursor: 'next-entry-cursor' }),
    );
    fireEvent.click(screen.getByText(PAGINATION_COPY.previousLabel));
    expect(useLogQueriesModule.useLogEntriesQuery).toHaveBeenLastCalledWith(
      undefined,
      expect.objectContaining({ cursor: undefined }),
    );

    // Search, logger dropdown (search + infinite scroll + select), filters, and reset
    jest.useFakeTimers();
    fireEvent.change(screen.getByPlaceholderText(LOG_ENTRIES_COPY.searchPlaceholder), {
      target: { value: 'deadlock' },
    });
    expect(useLogQueriesModule.useLogEntriesQuery).not.toHaveBeenLastCalledWith(
      undefined,
      expect.objectContaining({ search: 'deadlock' }),
    );
    act(() => {
      jest.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
    });
    expect(useLogQueriesModule.useLogEntriesQuery).toHaveBeenLastCalledWith(
      undefined,
      expect.objectContaining({ search: 'deadlock' }),
    );

    fireEvent.click(screen.getByRole('button', { name: LOG_ENTRIES_COPY.columns.logger }));
    const loggerSearchInput = screen.getByPlaceholderText(LOG_ENTRIES_COPY.loggerSearchPlaceholder);
    fireEvent.change(loggerSearchInput, { target: { value: 'bill' } });
    act(() => {
      jest.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
    });
    expect(useLogQueriesModule.useInfiniteLogEntryLoggersQuery).toHaveBeenLastCalledWith(
      undefined,
      'bill',
    );
    const scrollArea = screen.getByRole('listbox').querySelector('.overflow-y-auto');
    if (scrollArea) {
      fireEvent.scroll(scrollArea);
    }
    expect(fetchNextLoggersPage).toHaveBeenCalled();
    fireEvent.click(screen.getByRole('option', { name: 'billing' }));
    jest.useRealTimers();

    fireEvent.click(screen.getByRole('button', { name: LOG_ENTRIES_COPY.columns.severity }));
    fireEvent.click(
      screen.getByRole('option', {
        name: SEVERITY_LABELS[ListAllLogEntriesSeverityEnum.Error],
      }),
    );

    fireEvent.click(screen.getByRole('button', { name: LOG_ENTRIES_COPY.malformedAllOption }));
    fireEvent.click(screen.getByRole('option', { name: LOG_ENTRIES_COPY.malformedOnlyOption }));

    fireEvent.click(
      screen.getByRole('button', {
        name: LOG_ENTRIES_COPY.sortLabels[ListAllLogEntriesSortByEnum.Timestamp],
      }),
    );
    fireEvent.click(
      screen.getByRole('option', {
        name: LOG_ENTRIES_COPY.sortLabels[ListAllLogEntriesSortByEnum.LineNumber],
      }),
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: LOG_ENTRIES_COPY.orderLabels[ListAllLogEntriesSortOrderEnum.Desc],
      }),
    );
    fireEvent.click(
      screen.getByRole('option', {
        name: LOG_ENTRIES_COPY.orderLabels[ListAllLogEntriesSortOrderEnum.Asc],
      }),
    );

    // Searchable File dropdown filter, debounced search, and infinite scroll load more
    fireEvent.click(screen.getByRole('button', { name: LOG_ENTRIES_COPY.fileFilterAria }));
    const fileSearchInput = screen.getByPlaceholderText(LOG_ENTRIES_COPY.fileSearchPlaceholder);
    jest.useFakeTimers();
    fireEvent.change(fileSearchInput, { target: { value: 'api' } });
    act(() => {
      jest.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
    });
    jest.useRealTimers();
    expect(useLogQueriesModule.useInfiniteLogFilesQuery).toHaveBeenLastCalledWith('api', true);
    fireEvent.click(screen.getByRole('option', { name: 'api.log' }));
    expect(useLogQueriesModule.useLogEntriesQuery).toHaveBeenLastCalledWith(
      undefined,
      expect.objectContaining({ fileId: 'f1' }),
    );
    fireEvent.click(screen.getByRole('button', { name: LOG_ENTRIES_COPY.fileFilterAria }));
    const fileScrollArea = screen.getByRole('listbox').querySelector('.overflow-y-auto');
    if (fileScrollArea) {
      fireEvent.scroll(fileScrollArea);
    }
    expect(fetchNextFilesPage).toHaveBeenCalled();

    // Date range filter
    const today = new Date();
    const todayKey = toDayKey(today);
    fireEvent.click(screen.getByRole('button', { name: DATE_RANGE_COPY.ariaLabel }));
    fireEvent.click(screen.getByRole('button', { name: todayKey }));
    fireEvent.click(screen.getByRole('button', { name: todayKey }));
    expect(useLogQueriesModule.useLogEntriesQuery).toHaveBeenLastCalledWith(
      undefined,
      expect.objectContaining({
        fromDate: toFromDateIso(today),
        toDate: toToDateIso(today),
      }),
    );

    // Page-size selector (20 -> 50 -> 100 -> 20)
    fireEvent.click(screen.getByRole('button', { name: PAGINATION_COPY.limitAriaLabel }));
    fireEvent.click(screen.getByRole('option', { name: `50 ${PAGINATION_COPY.limitSuffix}` }));
    expect(useLogQueriesModule.useLogEntriesQuery).toHaveBeenLastCalledWith(
      undefined,
      expect.objectContaining({ limit: 50 }),
    );
    fireEvent.click(screen.getByRole('button', { name: PAGINATION_COPY.limitAriaLabel }));
    fireEvent.click(screen.getByRole('option', { name: `100 ${PAGINATION_COPY.limitSuffix}` }));
    expect(useLogQueriesModule.useLogEntriesQuery).toHaveBeenLastCalledWith(
      undefined,
      expect.objectContaining({ limit: 100 }),
    );
    fireEvent.click(screen.getByRole('button', { name: PAGINATION_COPY.limitAriaLabel }));
    fireEvent.click(screen.getByRole('option', { name: `20 ${PAGINATION_COPY.limitSuffix}` }));
    expect(useLogQueriesModule.useLogEntriesQuery).toHaveBeenLastCalledWith(
      undefined,
      expect.objectContaining({ limit: 20 }),
    );

    // Fallback label when selectedFileId is not in current fileOptions page
    jest.mocked(useLogQueriesModule.useInfiniteLogFilesQuery).mockReturnValueOnce({
      data: undefined,
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextFilesPage,
    } as never);
    fireEvent.click(screen.getByRole('button', { name: DATE_RANGE_COPY.clearAria }));
    fireEvent.click(screen.getByText(LOG_ENTRIES_COPY.clearFiltersLabel));
    expect(useLogQueriesModule.useLogEntriesQuery).toHaveBeenLastCalledWith(
      undefined,
      expect.objectContaining({ search: undefined, logger: undefined, severity: undefined }),
    );
  });

  it('supports file-scoped investigation, error retries, and back navigation', () => {
    jest.mocked(useLogQueriesModule.useFileAnalyticsQuery).mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      refetch: refetchAnalytics,
      data: {
        totalParsedEntries: 1,
        malformedLineCount: 0,
        untimestampedCount: 0,
        severityCounts: {
          fatal: 0,
          error: 1,
          warn: 0,
          info: 0,
          debug: 0,
          trace: 0,
          unknown: 0,
        },
        timeline: [
          {
            bucket: '2026-12-13T10:00:00Z',
            total: 1,
            fatal: 0,
            error: 1,
            warn: 0,
            info: 0,
            debug: 0,
            trace: 0,
            unknown: 0,
          },
        ],
      },
    } as never);
    jest.mocked(useLogQueriesModule.useFileErrorGroupsQuery).mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      refetch: refetchErrorGroups,
      data: {
        items: [
          {
            id: 'eg-1',
            logFileId: 'f1',
            fingerprint: 'fp-123',
            normalizedMessage: 'Database deadlock on shard <num>',
            severity: LogEntrySeverityEnum.Error,
            occurrenceCount: 5,
            firstSeenAt: '2026-12-13T10:00:00Z',
            lastSeenAt: '2026-12-13T10:05:00Z',
            sampleLineNumber: 42,
            sampleRawContent: 'ERROR Database deadlock on shard 2',
          },
        ],
        page: 1,
        limit: ERROR_GROUPS_DEFAULT_LIMIT,
        total: 10,
        hasMore: true,
      },
    } as never);
    jest.mocked(useLogQueriesModule.useLogFileQuery).mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      refetch: refetchFile,
      data: {
        id: 'f1',
        originalFilename: 'api.log',
        mimeType: 'text/plain',
        fileSizeBytes: 100,
        processingStatus: LogFileSummaryProcessingStatusEnum.Completed,
        processingError: null,
        totalLineCount: 1,
        parsedEntryCount: 1,
        malformedLineCount: 0,
        severityCounts: {
          fatal: 0,
          error: 1,
          warn: 0,
          info: 0,
          debug: 0,
          trace: 0,
          unknown: 0,
        },
        earliestTimestamp: null,
        latestTimestamp: null,
        processedAt: null,
        createdAt: '2026-12-13T10:00:00Z',
      },
    } as never);

    const { unmount } = render(
      <MemoryRouter initialEntries={['/dashboard/files/f1']}>
        <Routes>
          <Route path={APP_ROUTES.dashboardFileDetail} element={<LogEntriesContainer />} />
          <Route path={APP_ROUTES.dashboardFiles} element={<div>Files List</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('api.log')).toBeTruthy();

    // CSV Export button
    fireEvent.click(screen.getByRole('button', { name: LOG_ENTRIES_COPY.exportCsvLabel }));
    expect(exportCsvMutate).toHaveBeenCalledWith('f1');

    // Error group filter (toggle on, toggle off, re-select, and clear)
    fireEvent.click(
      screen.getByRole('button', { name: LOG_ENTRIES_COPY.analytics.filterGroupAction }),
    );
    expect(useLogQueriesModule.useLogEntriesQuery).toHaveBeenLastCalledWith(
      'f1',
      expect.objectContaining({ fingerprint: 'fp-123' }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: LOG_ENTRIES_COPY.analytics.activeGroupAction }),
    );
    expect(useLogQueriesModule.useLogEntriesQuery).toHaveBeenLastCalledWith(
      'f1',
      expect.objectContaining({ fingerprint: undefined }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: LOG_ENTRIES_COPY.analytics.filterGroupAction }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(LOG_ENTRIES_COPY.clearFingerprintLabel) }),
    );
    expect(useLogQueriesModule.useLogEntriesQuery).toHaveBeenLastCalledWith(
      'f1',
      expect.objectContaining({ fingerprint: undefined }),
    );

    // Error groups pagination next -> prev
    const nextButtons = screen.getAllByText(PAGINATION_COPY.nextLabel);
    if (nextButtons[0]) {
      fireEvent.click(nextButtons[0]);
    }
    expect(useLogQueriesModule.useFileErrorGroupsQuery).toHaveBeenLastCalledWith('f1', {
      page: 2,
      limit: ERROR_GROUPS_DEFAULT_LIMIT,
    });
    const prevButtons = screen.getAllByText(PAGINATION_COPY.previousLabel);
    if (prevButtons[0]) {
      fireEvent.click(prevButtons[0]);
    }
    expect(useLogQueriesModule.useFileErrorGroupsQuery).toHaveBeenLastCalledWith('f1', {
      page: 1,
      limit: ERROR_GROUPS_DEFAULT_LIMIT,
    });

    fireEvent.click(screen.getByText(LOG_ENTRIES_COPY.backToFilesLabel));
    expect(screen.getByText('Files List')).toBeTruthy();
    unmount();

    // Error states for file summary, analytics, error groups, and entries
    jest.mocked(useLogQueriesModule.useInfiniteLogFilesQuery).mockReturnValue({
      data: undefined,
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextFilesPage,
    } as never);
    jest.mocked(useLogQueriesModule.useFileAnalyticsQuery).mockReturnValue({
      isLoading: false,
      isError: true,
      error: new Error('Analytics fetch error'),
      refetch: refetchAnalytics,
      data: undefined,
    } as never);
    jest.mocked(useLogQueriesModule.useFileErrorGroupsQuery).mockReturnValue({
      isLoading: false,
      isError: true,
      error: new Error('Error groups fetch error'),
      refetch: refetchErrorGroups,
      data: undefined,
    } as never);
    jest.mocked(useLogQueriesModule.useInfiniteLogEntryLoggersQuery).mockReturnValue({
      data: undefined,
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextLoggersPage,
    } as never);
    jest.mocked(useLogQueriesModule.useLogFileQuery).mockReturnValue({
      isLoading: false,
      isError: true,
      error: new Error('File summary error'),
      refetch: refetchFile,
      data: undefined,
    } as never);
    jest.mocked(useLogQueriesModule.useLogEntriesQuery).mockReturnValue({
      isLoading: false,
      isFetching: false,
      isError: true,
      error: new Error('Entries fetch error'),
      refetch: refetchEntries,
      data: undefined,
    } as never);

    const { unmount: unmountFileErrors } = render(
      <MemoryRouter initialEntries={['/dashboard/files/f1']}>
        <Routes>
          <Route path={APP_ROUTES.dashboardFileDetail} element={<LogEntriesContainer />} />
        </Routes>
      </MemoryRouter>,
    );

    const retryButtons = screen.getAllByRole('button', { name: 'Retry' });
    expect(retryButtons).toHaveLength(2);
    if (retryButtons[0] && retryButtons[1]) {
      fireEvent.click(retryButtons[0]);
      fireEvent.click(retryButtons[1]);
    }
    expect(refetchFile).toHaveBeenCalledTimes(1);
    expect(refetchEntries).toHaveBeenCalledTimes(1);
    unmountFileErrors();

    // Error states for analytics and error groups when fileSummary is loaded
    jest.mocked(useLogQueriesModule.useLogFileQuery).mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      refetch: refetchFile,
      data: {
        id: 'f1',
        originalFilename: 'api.log',
        mimeType: 'text/plain',
        fileSizeBytes: 100,
        processingStatus: LogFileSummaryProcessingStatusEnum.Completed,
        processingError: null,
        totalLineCount: 1,
        parsedEntryCount: 1,
        malformedLineCount: 0,
        severityCounts: {
          fatal: 0,
          error: 1,
          warn: 0,
          info: 0,
          debug: 0,
          trace: 0,
          unknown: 0,
        },
        earliestTimestamp: null,
        latestTimestamp: null,
        processedAt: null,
        createdAt: '2026-12-13T10:00:00Z',
      },
    } as never);
    jest.mocked(useLogQueriesModule.useLogEntriesQuery).mockReturnValue({
      isLoading: false,
      isFetching: false,
      isError: false,
      error: null,
      refetch: refetchEntries,
      data: { items: [], pageInfo: { limit: 20, nextCursor: null, hasNextPage: false } },
    } as never);

    const { unmount: unmountAnalyticsErrors } = render(
      <MemoryRouter initialEntries={['/dashboard/files/f1']}>
        <Routes>
          <Route path={APP_ROUTES.dashboardFileDetail} element={<LogEntriesContainer />} />
        </Routes>
      </MemoryRouter>,
    );
    const analyticsRetryButtons = screen.getAllByRole('button', { name: 'Retry' });
    expect(analyticsRetryButtons).toHaveLength(3);
    for (const button of analyticsRetryButtons) {
      fireEvent.click(button);
    }
    expect(refetchAnalytics).toHaveBeenCalledTimes(2);
    expect(refetchErrorGroups).toHaveBeenCalledTimes(1);
    unmountAnalyticsErrors();

    // Defensive: hasNextPage true with null nextCursor
    jest.mocked(useLogQueriesModule.useFileAnalyticsQuery).mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      refetch: refetchAnalytics,
      data: {
        totalParsedEntries: 1,
        malformedLineCount: 0,
        untimestampedCount: 0,
        severityCounts: {
          fatal: 0,
          error: 1,
          warn: 0,
          info: 0,
          debug: 0,
          trace: 0,
          unknown: 0,
        },
        timeline: [
          {
            bucket: '2026-12-13T10:00:00Z',
            total: 1,
            fatal: 0,
            error: 1,
            warn: 0,
            info: 0,
            debug: 0,
            trace: 0,
            unknown: 0,
          },
        ],
      },
    } as never);
    jest.mocked(useLogQueriesModule.useFileErrorGroupsQuery).mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      refetch: refetchErrorGroups,
      data: {
        items: [
          {
            id: 'eg-1',
            logFileId: 'f1',
            fingerprint: 'fp-123',
            normalizedMessage: 'Database deadlock on shard <num>',
            severity: LogEntrySeverityEnum.Error,
            occurrenceCount: 5,
            firstSeenAt: '2026-12-13T10:00:00Z',
            lastSeenAt: '2026-12-13T10:05:00Z',
            sampleLineNumber: 42,
            sampleRawContent: 'ERROR Database deadlock on shard 2',
          },
        ],
        page: 1,
        limit: ERROR_GROUPS_DEFAULT_LIMIT,
        total: 10,
        hasMore: true,
      },
    } as never);
    jest.mocked(useLogQueriesModule.useLogFileQuery).mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      refetch: refetchFile,
      data: undefined,
    } as never);
    jest.mocked(useLogQueriesModule.useInfiniteLogEntryLoggersQuery).mockReturnValue({
      data: {
        pages: [{ loggers: ['billing', 'nginx'], page: 1, limit: 15, total: 2, hasMore: false }],
      },
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextLoggersPage,
    } as never);
    jest.mocked(useLogQueriesModule.useLogEntriesQuery).mockReturnValue({
      isLoading: false,
      isFetching: false,
      isError: false,
      error: null,
      refetch: refetchEntries,
      data: {
        items: [
          {
            id: 'e1',
            logFileId: 'f1',
            lineNumber: 1,
            endLineNumber: 1,
            timestamp: null,
            severity: null,
            rawSeverity: null,
            message: 'line',
            rawContent: 'line',
            logger: null,
            thread: null,
            normalizedMessage: null,
            fingerprint: null,
            isMalformed: true,
            parseErrorReason: 'unknown',
            createdAt: '2026-12-13T10:00:00Z',
          },
        ],
        pageInfo: { limit: 20, nextCursor: null, hasNextPage: true },
      },
    } as never);
    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardEntries]}>
        <Routes>
          <Route path={APP_ROUTES.dashboardEntries} element={<LogEntriesContainer />} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByText(PAGINATION_COPY.nextLabel));
    expect(screen.getByText(/Page 1/)).toBeTruthy();
  });
});
