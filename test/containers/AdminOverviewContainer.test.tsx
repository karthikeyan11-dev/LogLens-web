import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { ADMIN_COPY } from '@/constants/admin';
import { APP_ROUTES } from '@/constants/routes';
import { AdminOverviewContainer } from '@/containers/admin/AdminOverviewContainer';

const mockUseAdminMetricsQuery = jest.fn();

jest.mock('@/hooks/useAdminQueries', () => ({
  get useAdminMetricsQuery() {
    return mockUseAdminMetricsQuery;
  },
}));

describe('AdminOverviewContainer', () => {
  const refetch = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading skeletons while metrics are loading', () => {
    mockUseAdminMetricsQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      error: null,
      refetch,
    });

    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardAdmin]}>
        <Routes>
          <Route path={APP_ROUTES.dashboardAdmin} element={<AdminOverviewContainer />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getAllByRole('status')).toHaveLength(6);
  });

  it('renders platform metrics and navigates to user management', () => {
    mockUseAdminMetricsQuery.mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      refetch,
      data: {
        users: {
          total: 25,
          active: 20,
          deactivated: 5,
          superAdmins: 2,
        },
        files: {
          total: 40,
          pending: 2,
          processing: 1,
          completed: 32,
          completedWithErrors: 3,
          failed: 2,
          totalSizeBytes: 2097152,
        },
        entries: {
          totalParsedEntries: 50000,
          totalMalformedLines: 120,
          totalErrorGroups: 85,
        },
      },
    });

    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardAdmin]}>
        <Routes>
          <Route path={APP_ROUTES.dashboardAdmin} element={<AdminOverviewContainer />} />
          <Route path={APP_ROUTES.dashboardAdminUsers} element={<div>Admin Users Page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('25')).toBeTruthy();
    expect(screen.getAllByText('50,000').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('2.00 MB')).toBeTruthy();
    expect(screen.getByText(ADMIN_COPY.overview.charts.outcomesTitle)).toBeTruthy();
    expect(screen.getByText(ADMIN_COPY.overview.charts.governanceTitle)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.overview.manageUsersAction }));
    expect(screen.getByText('Admin Users Page')).toBeTruthy();
  });

  it('renders error state and retries on click', () => {
    mockUseAdminMetricsQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('Metrics load failed'),
      refetch,
    });

    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardAdmin]}>
        <Routes>
          <Route path={APP_ROUTES.dashboardAdmin} element={<AdminOverviewContainer />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Metrics load failed')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });
});
