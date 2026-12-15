import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { UserProfileRoleEnum } from '@/api/sdk';
import { APP_ROUTES } from '@/constants/routes';
import { SuperAdminRouteContainer } from '@/containers/auth/SuperAdminRouteContainer';

const mockUseAuth = jest.fn();

jest.mock('@/hooks/useAuth', () => ({
  get useAuth() {
    return mockUseAuth;
  },
}));

describe('SuperAdminRouteContainer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('redirects unauthenticated users to login', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      isAuthenticated: false,
      isUserLoading: false,
      setSession: jest.fn(),
      clearSession: jest.fn(),
    });

    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardAdmin]}>
        <Routes>
          <Route path={APP_ROUTES.login} element={<div>Login Page</div>} />
          <Route element={<SuperAdminRouteContainer />}>
            <Route path={APP_ROUTES.dashboardAdmin} element={<div>Admin Page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Login Page')).toBeTruthy();
  });

  it('shows loading indicator while hydrating user profile', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      token: 'jwt-token',
      isAuthenticated: true,
      isUserLoading: true,
      setSession: jest.fn(),
      clearSession: jest.fn(),
    });

    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardAdmin]}>
        <Routes>
          <Route element={<SuperAdminRouteContainer />}>
            <Route path={APP_ROUTES.dashboardAdmin} element={<div>Admin Page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole('status')).toBeTruthy();
  });

  it('redirects non-super-admin users to dashboard', () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: 'u1',
        email: 'user@example.com',
        name: 'Regular User',
        role: UserProfileRoleEnum.User,
        createdAt: '2026-12-13T10:00:00Z',
      },
      token: 'jwt-token',
      isAuthenticated: true,
      isUserLoading: false,
      setSession: jest.fn(),
      clearSession: jest.fn(),
    });

    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardAdmin]}>
        <Routes>
          <Route path={APP_ROUTES.dashboard} element={<div>User Dashboard</div>} />
          <Route element={<SuperAdminRouteContainer />}>
            <Route path={APP_ROUTES.dashboardAdmin} element={<div>Admin Page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('User Dashboard')).toBeTruthy();
  });

  it('renders outlet for authenticated SUPER_ADMIN users', () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: 'admin-1',
        email: 'admin@example.com',
        name: 'Super Admin',
        role: UserProfileRoleEnum.SuperAdmin,
        createdAt: '2026-12-13T10:00:00Z',
      },
      token: 'jwt-token',
      isAuthenticated: true,
      isUserLoading: false,
      setSession: jest.fn(),
      clearSession: jest.fn(),
    });

    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardAdmin]}>
        <Routes>
          <Route element={<SuperAdminRouteContainer />}>
            <Route path={APP_ROUTES.dashboardAdmin} element={<div>Admin Page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Admin Page')).toBeTruthy();
  });
});
