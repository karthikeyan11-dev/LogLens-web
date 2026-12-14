import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { APP_ROUTES } from '@/constants/routes';
import { ProtectedRouteContainer } from '@/containers/auth/ProtectedRouteContainer';
import * as useAuthModule from '@/hooks/useAuth';

jest.mock('@/hooks/useAuth');

describe('ProtectedRouteContainer', () => {
  it('redirects unauthenticated users to login and renders outlet for authenticated users', () => {
    jest.mocked(useAuthModule.useAuth).mockReturnValue({
      user: null,
      token: null,
      isAuthenticated: false,
      setSession: jest.fn(),
      clearSession: jest.fn(),
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboard]}>
        <Routes>
          <Route path={APP_ROUTES.login} element={<div>Login Page</div>} />
          <Route element={<ProtectedRouteContainer />}>
            <Route path={APP_ROUTES.dashboard} element={<div>Protected Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText('Login Page')).toBeTruthy();
    unmount();

    jest.mocked(useAuthModule.useAuth).mockReturnValue({
      user: {
        id: 'u1',
        name: 'Kishore',
        email: 'kishore@loglens.dev',
        role: 'USER',
        isActive: true,
        createdAt: '2026-12-13T10:00:00Z',
      },
      token: 'jwt',
      isAuthenticated: true,
      setSession: jest.fn(),
      clearSession: jest.fn(),
    });

    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboard]}>
        <Routes>
          <Route element={<ProtectedRouteContainer />}>
            <Route path={APP_ROUTES.dashboard} element={<div>Protected Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText('Protected Content')).toBeTruthy();
  });
});
