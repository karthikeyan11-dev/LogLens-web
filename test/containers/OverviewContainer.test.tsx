import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';

import { LogFileSummaryProcessingStatusEnum } from '@/api/sdk';
import { DASHBOARD_COPY } from '@/constants/dashboard';
import { APP_ROUTES } from '@/constants/routes';
import { OverviewContainer } from '@/containers/dashboard/OverviewContainer';

const mockUseLogFilesQuery = jest.fn();
const mockUseWorkspaceAnalyticsQuery = jest.fn();

jest.mock('@/hooks/useLogQueries', () => ({
  get useLogFilesQuery() {
    return mockUseLogFilesQuery;
  },
  get useWorkspaceAnalyticsQuery() {
    return mockUseWorkspaceAnalyticsQuery;
  },
}));

const mockOutletContext = { openUploadModal: jest.fn() };

function OutletWrapper() {
  return <Outlet context={mockOutletContext} />;
}

describe('OverviewContainer', () => {
  it('computes real metrics from uploaded files, handles error retry, and navigates', () => {
    const refetch = jest.fn();
    const refetchAnalytics = jest.fn();
    mockUseWorkspaceAnalyticsQuery.mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      refetch: refetchAnalytics,
      data: {
        totalParsedEntries: 98,
        malformedLineCount: 2,
        untimestampedCount: 0,
        severityCounts: {
          fatal: 1,
          error: 4,
          warn: 5,
          info: 88,
          debug: 0,
          trace: 0,
          unknown: 0,
        },
        timeline: [
          {
            bucket: '2026-12-13T10:00:00Z',
            total: 98,
            error: 5,
            warn: 5,
            info: 88,
            other: 0,
          },
        ],
      },
    });
    mockUseLogFilesQuery.mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      refetch,
      data: {
        items: [
          {
            id: 'f1',
            originalFilename: 'api.log',
            mimeType: 'text/plain',
            fileSizeBytes: 2048,
            processingStatus: LogFileSummaryProcessingStatusEnum.Completed,
            processingError: null,
            totalLineCount: 100,
            parsedEntryCount: 98,
            malformedLineCount: 2,
            severityCounts: {
              fatal: 1,
              error: 4,
              warn: 5,
              info: 88,
              debug: 0,
              trace: 0,
              unknown: 0,
            },
            earliestTimestamp: null,
            latestTimestamp: null,
            processedAt: '2026-12-13T10:01:00Z',
            createdAt: '2026-12-13T10:00:00Z',
          },
          {
            id: 'f2',
            originalFilename: 'worker.log',
            mimeType: 'text/plain',
            fileSizeBytes: 512,
            processingStatus: LogFileSummaryProcessingStatusEnum.Processing,
            processingError: null,
            totalLineCount: 0,
            parsedEntryCount: 0,
            malformedLineCount: 0,
            severityCounts: {
              fatal: 0,
              error: 0,
              warn: 0,
              info: 0,
              debug: 0,
              trace: 0,
              unknown: 0,
            },
            earliestTimestamp: null,
            latestTimestamp: null,
            processedAt: null,
            createdAt: '2026-12-13T10:02:00Z',
          },
        ],
        pageInfo: { limit: 20, nextCursor: null, hasNextPage: false },
      },
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboard]}>
        <Routes>
          <Route element={<OutletWrapper />}>
            <Route path={APP_ROUTES.dashboard} element={<OverviewContainer />} />
          </Route>
          <Route path={APP_ROUTES.dashboardFileDetail} element={<div>File Detail</div>} />
          <Route path={APP_ROUTES.dashboardFiles} element={<div>All Files</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText(DASHBOARD_COPY.overview.metrics.totalFilesLabel)).toBeTruthy();
    expect(screen.getAllByText('98').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('10').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('api.log')).toBeTruthy();

    const inspectButtons = screen.getAllByText('Inspect');
    expect(inspectButtons.length).toBeGreaterThan(0);
    if (inspectButtons[0]) {
      fireEvent.click(inspectButtons[0]);
    }
    expect(screen.getByText('File Detail')).toBeTruthy();
    unmount();

    // Test View all files navigation and error retry state
    mockUseWorkspaceAnalyticsQuery.mockReturnValue({
      isLoading: false,
      isError: true,
      error: new Error('Analytics load failed'),
      refetch: refetchAnalytics,
      data: undefined,
    });
    mockUseLogFilesQuery.mockReturnValue({
      isLoading: false,
      isError: true,
      error: new Error('Overview load failed'),
      refetch,
      data: undefined,
    });

    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboard]}>
        <Routes>
          <Route element={<OutletWrapper />}>
            <Route path={APP_ROUTES.dashboard} element={<OverviewContainer />} />
          </Route>
          <Route path={APP_ROUTES.dashboardFiles} element={<div>All Files</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Overview load failed')).toBeTruthy();
    expect(screen.getAllByText('Analytics load failed')).toHaveLength(2);
    const retryButtons = screen.getAllByRole('button', { name: 'Retry' });
    expect(retryButtons).toHaveLength(3);
    if (retryButtons[0] && retryButtons[1] && retryButtons[2]) {
      fireEvent.click(retryButtons[0]);
      fireEvent.click(retryButtons[1]);
      fireEvent.click(retryButtons[2]);
    }
    expect(refetchAnalytics).toHaveBeenCalledTimes(2);
    expect(refetch).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText(DASHBOARD_COPY.overview.viewAllFiles));
    expect(screen.getByText('All Files')).toBeTruthy();
  });

  it('navigates to log entries filtered by severity when clicking a severity row', () => {
    const refetch = jest.fn();
    const refetchAnalytics = jest.fn();
    mockUseWorkspaceAnalyticsQuery.mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      refetch: refetchAnalytics,
      data: {
        totalParsedEntries: 10,
        malformedLineCount: 2,
        untimestampedCount: 0,
        severityCounts: {
          fatal: 0,
          error: 4,
          warn: 1,
          info: 5,
          debug: 0,
          trace: 0,
          unknown: 0,
        },
        timeline: [],
      },
    });
    mockUseLogFilesQuery.mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      refetch,
      data: {
        items: [],
        pageInfo: { limit: 20, nextCursor: null, hasNextPage: false },
      },
    });

    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboard]}>
        <Routes>
          <Route element={<OutletWrapper />}>
            <Route path={APP_ROUTES.dashboard} element={<OverviewContainer />} />
            <Route path={APP_ROUTES.dashboardEntries} element={<div>Filtered Entries</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /ERROR/i }));
    expect(screen.getByText('Filtered Entries')).toBeTruthy();
  });
});
