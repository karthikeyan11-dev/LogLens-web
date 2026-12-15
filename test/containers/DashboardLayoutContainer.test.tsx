import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useOutletContext } from 'react-router-dom';

import { DASHBOARD_COPY } from '@/constants/dashboard';
import { LOG_UPLOAD_COPY } from '@/constants/logs';
import { APP_ROUTES } from '@/constants/routes';
import { STORAGE_KEYS } from '@/constants/storageKeys';
import {
  DashboardLayoutContainer,
  type DashboardOutletContext,
} from '@/containers/dashboard/DashboardLayoutContainer';
import * as useAuthModule from '@/hooks/useAuth';
import * as useToastModule from '@/hooks/useToast';

const mockUseLogoutMutation = jest.fn();
const mockUseLogFilesQuery = jest.fn();
const mockUseUploadLogFileMutation = jest.fn();

jest.mock('@/hooks/useAuth');
jest.mock('@/hooks/useAuthMutations', () => ({
  get useLogoutMutation() {
    return mockUseLogoutMutation;
  },
}));
jest.mock('@/hooks/useLogQueries', () => ({
  get useLogFilesQuery() {
    return mockUseLogFilesQuery;
  },
}));
jest.mock('@/hooks/useLogMutations', () => ({
  get useUploadLogFileMutation() {
    return mockUseUploadLogFileMutation;
  },
}));
jest.mock('@/hooks/useToast');

function OutletTrigger() {
  const { openUploadModal } = useOutletContext<DashboardOutletContext>();
  return (
    <button type="button" onClick={openUploadModal}>
      Trigger Upload
    </button>
  );
}

describe('DashboardLayoutContainer', () => {
  const clearSession = jest.fn();
  const showSuccess = jest.fn();
  const logoutMutate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    mockUseLogoutMutation.mockReturnValue({
      mutate: logoutMutate,
    });
    jest.mocked(useAuthModule.useAuth).mockReturnValue({
      user: {
        id: 'u1',
        name: 'Karthi M',
        email: 'karthi@loglens.dev',
        role: 'USER',
        isActive: true,
        createdAt: '2026-12-13T10:00:00Z',
      },
      token: 'jwt',
      isAuthenticated: true,
      setSession: jest.fn(),
      clearSession,
    });
    jest.mocked(useToastModule.useToast).mockReturnValue({
      toasts: [],
      showSuccess,
      showError: jest.fn(),
      dismissToast: jest.fn(),
    });
    mockUseLogFilesQuery.mockReturnValue({
      data: {
        items: [],
        pageInfo: { limit: 50, nextCursor: null, hasNextPage: false },
      },
    });
    mockUseUploadLogFileMutation.mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
    });
  });

  it('renders sidebar navigation, upload modal, mobile menu, and confirms sign out', () => {
    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboard]}>
        <Routes>
          <Route element={<DashboardLayoutContainer />}>
            <Route path={APP_ROUTES.dashboard} element={<OutletTrigger />} />
            <Route path={APP_ROUTES.dashboardEntries} element={<div>Entries Page</div>} />
          </Route>
          <Route path={APP_ROUTES.login} element={<div>Login Screen</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Karthi M')).toBeTruthy();

    // Mobile menu open & close
    fireEvent.click(screen.getByLabelText(DASHBOARD_COPY.topBar.openMenuAria));
    fireEvent.click(screen.getByLabelText(DASHBOARD_COPY.topBar.closeMenuAria));

    // Upload modal open via outlet & close
    fireEvent.click(screen.getByText('Trigger Upload'));
    expect(screen.getByText(LOG_UPLOAD_COPY.title)).toBeTruthy();
    fireEvent.click(screen.getByText(LOG_UPLOAD_COPY.cancelLabel));

    // Sign out cancel & confirm
    const signOutButtons = screen.getAllByLabelText(DASHBOARD_COPY.profile.signOutAria);
    const firstSignOutButton = signOutButtons[0];
    fireEvent.click(firstSignOutButton);
    const dialog = screen.getByRole('dialog');
    fireEvent.click(
      within(dialog).getByRole('button', {
        name: DASHBOARD_COPY.profile.signOutDialog.cancelLabel,
      }),
    );
    expect(clearSession).not.toHaveBeenCalled();

    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, 'refresh-token-123');
    fireEvent.click(firstSignOutButton);
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: DASHBOARD_COPY.profile.signOutDialog.confirmLabel,
      }),
    );
    expect(logoutMutate).toHaveBeenCalledWith({ refreshToken: 'refresh-token-123' });
    expect(clearSession).toHaveBeenCalled();
    expect(showSuccess).toHaveBeenCalled();
    expect(screen.getByText('Login Screen')).toBeTruthy();
  });

  it('renders fallback titles for files, file detail, and null user', () => {
    jest.mocked(useAuthModule.useAuth).mockReturnValue({
      user: null,
      token: null,
      isAuthenticated: true,
      setSession: jest.fn(),
      clearSession,
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboard]}>
        <Routes>
          <Route element={<DashboardLayoutContainer />}>
            <Route path={APP_ROUTES.dashboard} element={<div>Home</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('heading', { name: DASHBOARD_COPY.titles.overviewFallback }),
    ).toBeTruthy();
    unmount();

    const { unmount: unmountFiles } = render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardFiles]}>
        <Routes>
          <Route element={<DashboardLayoutContainer />}>
            <Route path={APP_ROUTES.dashboardFiles} element={<div>Files</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getAllByText(DASHBOARD_COPY.titles.files).length).toBeGreaterThan(0);
    unmountFiles();

    const { unmount: unmountEntries } = render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardEntries]}>
        <Routes>
          <Route element={<DashboardLayoutContainer />}>
            <Route path={APP_ROUTES.dashboardEntries} element={<div>Entries</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getAllByText(DASHBOARD_COPY.titles.entries).length).toBeGreaterThan(0);
    unmountEntries();

    const { unmount: unmountFileDetail } = render(
      <MemoryRouter initialEntries={['/dashboard/files/f123']}>
        <Routes>
          <Route element={<DashboardLayoutContainer />}>
            <Route path={APP_ROUTES.dashboardFileDetail} element={<div>Detail</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText(DASHBOARD_COPY.titles.fileDetail)).toBeTruthy();
    unmountFileDetail();

    jest.mocked(useAuthModule.useAuth).mockReturnValue({
      user: {
        id: 'admin-1',
        email: 'admin@example.com',
        name: 'Super Admin',
        role: 'SUPER_ADMIN',
        isActive: true,
        lastLoginAt: null,
        createdAt: '2026-12-13T10:00:00Z',
      },
      token: 'token',
      isAuthenticated: true,
      setSession: jest.fn(),
      clearSession,
    });

    const { unmount: unmountAdminOverview } = render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardAdmin]}>
        <Routes>
          <Route element={<DashboardLayoutContainer />}>
            <Route path={APP_ROUTES.dashboardAdmin} element={<div>Admin Overview</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText(DASHBOARD_COPY.navGroups.admin)).toBeTruthy();
    expect(screen.getAllByText(DASHBOARD_COPY.titles.adminOverview).length).toBeGreaterThan(0);
    unmountAdminOverview();

    const { unmount: unmountAdminUsers } = render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardAdminUsers]}>
        <Routes>
          <Route element={<DashboardLayoutContainer />}>
            <Route path={APP_ROUTES.dashboardAdminUsers} element={<div>Admin Users</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getAllByText(DASHBOARD_COPY.titles.adminUsers).length).toBeGreaterThan(0);
    unmountAdminUsers();

    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardAdminInquiries]}>
        <Routes>
          <Route element={<DashboardLayoutContainer />}>
            <Route path={APP_ROUTES.dashboardAdminInquiries} element={<div>Admin Inquiries</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getAllByText(DASHBOARD_COPY.titles.adminInquiries).length).toBeGreaterThan(0);
  });
});
