import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';

import { authApi } from '@/api/client';
import { UserProfileRoleEnum } from '@/api/sdk';
import {
  AUTH_LAYOUT_COPY,
  AUTH_TABS_COPY,
  AUTH_VALIDATION_ERRORS,
  SIGN_IN_COPY,
} from '@/constants/auth';
import { APP_ROUTES } from '@/constants/routes';
import { SignInContainer } from '@/containers/auth/SignInContainer';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual<Record<string, unknown>>('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const renderWithProviders = (ui: ReactElement): void => {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter>{ui}</MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>,
  );
};

describe('SignInContainer', () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    localStorage.clear();
  });

  it('validates email and password before calling login API and toggles password visibility', () => {
    renderWithProviders(<SignInContainer />);

    fireEvent.click(screen.getByRole('button', { name: SIGN_IN_COPY.submitLabel }));
    expect(screen.getByRole('alert').textContent).toBe(AUTH_VALIDATION_ERRORS.invalidEmail);

    fireEvent.change(screen.getByPlaceholderText(SIGN_IN_COPY.emailPlaceholder), {
      target: { value: 'dev@loglens.dev' },
    });
    fireEvent.click(screen.getByRole('button', { name: SIGN_IN_COPY.submitLabel }));
    expect(screen.getByRole('alert').textContent).toBe(AUTH_VALIDATION_ERRORS.passwordRequired);

    const passwordInput = screen.getByPlaceholderText<HTMLInputElement>(
      SIGN_IN_COPY.passwordPlaceholder,
    );
    expect(passwordInput.type).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: SIGN_IN_COPY.showPasswordLabel }));
    expect(passwordInput.type).toBe('text');
  });

  it('handles login onSuccess, onError, tab switch, and forgot password navigation', async () => {
    const loginSpy = jest.spyOn(authApi, 'login');
    loginSpy.mockRejectedValueOnce(new Error('Invalid email or password'));

    renderWithProviders(<SignInContainer />);

    fireEvent.change(screen.getByPlaceholderText(SIGN_IN_COPY.emailPlaceholder), {
      target: { value: 'dev@loglens.dev' },
    });
    fireEvent.change(screen.getByPlaceholderText(SIGN_IN_COPY.passwordPlaceholder), {
      target: { value: 'Password123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: SIGN_IN_COPY.submitLabel }));

    await waitFor(() => {
      expect(screen.getAllByRole('alert')[0]?.textContent).toBe('Invalid email or password');
    });

    loginSpy.mockResolvedValueOnce({
      token: 'jwt-token',
      refreshToken: 'refresh-token',
      user: {
        id: 'u1',
        email: 'dev@loglens.dev',
        name: 'Dev User',
        role: 'USER',
        isActive: true,
        lastLoginAt: null,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: SIGN_IN_COPY.submitLabel }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(APP_ROUTES.dashboard);
    });

    loginSpy.mockResolvedValueOnce({
      token: 'admin-jwt-token',
      refreshToken: 'admin-refresh-token',
      user: {
        id: 'admin-1',
        email: 'admin@loglens.dev',
        name: 'Super Admin',
        role: UserProfileRoleEnum.SuperAdmin,
        isActive: true,
        lastLoginAt: null,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: SIGN_IN_COPY.submitLabel }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(APP_ROUTES.dashboardAdmin);
    });

    fireEvent.click(screen.getByRole('tab', { name: AUTH_TABS_COPY.signUpTab }));
    expect(mockNavigate).toHaveBeenCalledWith(APP_ROUTES.register, { replace: true });

    fireEvent.click(screen.getByRole('button', { name: SIGN_IN_COPY.forgotAction }));
    expect(mockNavigate).toHaveBeenCalledWith(APP_ROUTES.forgotPassword);

    fireEvent.click(screen.getByRole('button', { name: AUTH_LAYOUT_COPY.topBackAriaLabel }));
    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });
});
