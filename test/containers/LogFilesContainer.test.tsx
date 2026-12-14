import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import {
  ListLogFilesSortByEnum,
  ListLogFilesSortOrderEnum,
  ListLogFilesStatusEnum,
  LogFileSummaryProcessingStatusEnum,
} from '@/api/sdk';
import {
  DATE_RANGE_COPY,
  LOG_FILES_COPY,
  PAGINATION_COPY,
  PROCESSING_STATUS_LABELS,
  SEARCH_DEBOUNCE_MS,
} from '@/constants/logs';
import { APP_ROUTES } from '@/constants/routes';
import { LogFilesContainer } from '@/containers/logFiles/LogFilesContainer';
import { toDayKey, toFromDateIso, toToDateIso } from '@/utils/dateRange';

const mockUseLogFilesQuery = jest.fn();
const mockUseDeleteLogFileMutation = jest.fn();

jest.mock('@/hooks/useLogQueries', () => ({
  get useLogFilesQuery() {
    return mockUseLogFilesQuery;
  },
}));

jest.mock('@/hooks/useLogMutations', () => ({
  get useDeleteLogFileMutation() {
    return mockUseDeleteLogFileMutation;
  },
}));

describe('LogFilesContainer', () => {
  const deleteMutate = jest.fn();
  const refetch = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseDeleteLogFileMutation.mockReturnValue({
      mutate: deleteMutate,
      isPending: false,
    });
    mockUseLogFilesQuery.mockReturnValue({
      isLoading: false,
      isFetching: false,
      isError: false,
      error: null,
      refetch,
      data: {
        items: [
          {
            id: 'f1',
            originalFilename: 'prod-api.log',
            mimeType: 'text/plain',
            fileSizeBytes: 1024,
            processingStatus: LogFileSummaryProcessingStatusEnum.Completed,
            processingError: null,
            totalLineCount: 20,
            parsedEntryCount: 20,
            malformedLineCount: 0,
            severityCounts: {
              fatal: 0,
              error: 1,
              warn: 2,
              info: 17,
              debug: 0,
              trace: 0,
              unknown: 0,
            },
            earliestTimestamp: null,
            latestTimestamp: null,
            processedAt: '2026-12-13T10:01:00Z',
            createdAt: '2026-12-13T10:00:00Z',
          },
        ],
        pageInfo: { limit: 20, nextCursor: 'cursor-2', hasNextPage: true },
      },
    });
  });

  it('supports search, filters, sorting, cursor pagination, inspect, and delete flows', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardFiles]}>
        <Routes>
          <Route path={APP_ROUTES.dashboardFiles} element={<LogFilesContainer />} />
          <Route path={APP_ROUTES.dashboardFileDetail} element={<div>File Detail View</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('prod-api.log')).toBeTruthy();

    // Pagination forward, backward, and direct page jump
    fireEvent.click(screen.getByText(PAGINATION_COPY.nextLabel));
    expect(mockUseLogFilesQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ cursor: 'cursor-2' }),
    );
    fireEvent.click(screen.getByRole('button', { name: `${PAGINATION_COPY.pageAriaPrefix} 1` }));
    expect(mockUseLogFilesQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ cursor: undefined }),
    );
    fireEvent.click(screen.getByRole('button', { name: `${PAGINATION_COPY.pageAriaPrefix} 2` }));
    expect(mockUseLogFilesQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ cursor: 'cursor-2' }),
    );
    fireEvent.click(screen.getByText(PAGINATION_COPY.previousLabel));
    expect(mockUseLogFilesQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ cursor: undefined }),
    );

    // Search (debounced 300ms) & dropdown filters
    jest.useFakeTimers();
    fireEvent.change(screen.getByPlaceholderText(LOG_FILES_COPY.searchPlaceholder), {
      target: { value: 'prod' },
    });
    expect(mockUseLogFilesQuery).not.toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'prod' }),
    );
    act(() => {
      jest.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
    });
    expect(mockUseLogFilesQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'prod' }),
    );
    jest.useRealTimers();

    fireEvent.click(screen.getByRole('button', { name: LOG_FILES_COPY.columns.status }));
    fireEvent.click(
      screen.getByRole('option', {
        name: PROCESSING_STATUS_LABELS[ListLogFilesStatusEnum.Completed],
      }),
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: LOG_FILES_COPY.sortLabels[ListLogFilesSortByEnum.CreatedAt],
      }),
    );
    fireEvent.click(
      screen.getByRole('option', {
        name: LOG_FILES_COPY.sortLabels[ListLogFilesSortByEnum.OriginalFilename],
      }),
    );

    // Date range filter select & clear
    const today = new Date();
    const todayKey = toDayKey(today);
    fireEvent.click(screen.getByRole('button', { name: DATE_RANGE_COPY.ariaLabel }));
    fireEvent.click(screen.getByRole('button', { name: todayKey }));
    fireEvent.click(screen.getByRole('button', { name: todayKey }));
    expect(mockUseLogFilesQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({
        fromDate: toFromDateIso(today),
        toDate: toToDateIso(today),
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: DATE_RANGE_COPY.clearAria }));
    expect(mockUseLogFilesQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ fromDate: undefined, toDate: undefined }),
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: LOG_FILES_COPY.orderLabels[ListLogFilesSortOrderEnum.Desc],
      }),
    );
    fireEvent.click(
      screen.getByRole('option', {
        name: LOG_FILES_COPY.orderLabels[ListLogFilesSortOrderEnum.Asc],
      }),
    );

    // Delete cancel & confirm
    fireEvent.click(screen.getByLabelText(`${LOG_FILES_COPY.deleteAction} prod-api.log`));
    fireEvent.click(screen.getByText(LOG_FILES_COPY.deleteCancelLabel));
    expect(screen.queryByRole('dialog')).toBeNull();

    deleteMutate.mockImplementation((_id: string, opts?: { onSuccess?: () => void }) => {
      opts?.onSuccess?.();
    });
    fireEvent.click(screen.getByLabelText(`${LOG_FILES_COPY.deleteAction} prod-api.log`));
    fireEvent.click(screen.getByText(LOG_FILES_COPY.deleteConfirmLabel));
    expect(deleteMutate).toHaveBeenCalledWith('f1', expect.any(Object));
    expect(screen.queryByRole('dialog')).toBeNull();

    // Inspect navigation
    fireEvent.click(screen.getByText(LOG_FILES_COPY.inspectAction));
    expect(screen.getByText('File Detail View')).toBeTruthy();
    unmount();

    // Error & retry state
    mockUseLogFilesQuery.mockReturnValue({
      isLoading: false,
      isFetching: false,
      isError: true,
      error: new Error('Files fetch failed'),
      refetch,
      data: undefined,
    });
    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardFiles]}>
        <Routes>
          <Route path={APP_ROUTES.dashboardFiles} element={<LogFilesContainer />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText('Files fetch failed')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(refetch).toHaveBeenCalledTimes(1);
    unmount();

    // Defensive: hasNextPage true with null nextCursor does not push undefined
    mockUseLogFilesQuery.mockReturnValue({
      isLoading: false,
      isFetching: false,
      isError: false,
      error: null,
      refetch,
      data: {
        items: [
          {
            id: 'f1',
            originalFilename: 'prod-api.log',
            mimeType: 'text/plain',
            fileSizeBytes: 1024,
            processingStatus: LogFileSummaryProcessingStatusEnum.Completed,
            processingError: null,
            totalLineCount: 20,
            parsedEntryCount: 20,
            malformedLineCount: 0,
            severityCounts: {
              fatal: 0,
              error: 1,
              warn: 2,
              info: 17,
              debug: 0,
              trace: 0,
              unknown: 0,
            },
            earliestTimestamp: null,
            latestTimestamp: null,
            processedAt: null,
            createdAt: '2026-12-13T10:00:00Z',
          },
        ],
        pageInfo: { limit: 20, nextCursor: null, hasNextPage: true },
      },
    });
    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardFiles]}>
        <Routes>
          <Route path={APP_ROUTES.dashboardFiles} element={<LogFilesContainer />} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByText(PAGINATION_COPY.nextLabel));
    expect(screen.getByText(/Page 1/)).toBeTruthy();
  });
});
