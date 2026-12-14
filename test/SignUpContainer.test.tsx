import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';

import { authApi } from '@/api/client';
import {
  AUTH_LAYOUT_COPY,
  AUTH_TABS_COPY,
  AUTH_VALIDATION_ERRORS,
  SIGN_UP_COPY,
} from '@/constants/auth';
import { APP_ROUTES } from '@/constants/routes';
import { SignUpContainer } from '@/containers/auth/SignUpContainer';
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

describe('SignUpContainer', () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    localStorage.clear();
  });

  it('validates step 1 fields, blocks existing email on step 1, supports step navigation, and validates step 2 passwords', async () => {
    const checkEmailSpy = jest.spyOn(authApi, 'checkEmail');
    checkEmailSpy.mockRejectedValueOnce(
      new Error('An account with this email already exists. Please try Sign in.'),
    );
    checkEmailSpy.mockResolvedValue({ message: 'Email is available' });

    renderWithProviders(<SignUpContainer />);

    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.nextLabel }));
    expect(screen.getByRole('alert').textContent).toBe(AUTH_VALIDATION_ERRORS.emptyName);

    fireEvent.change(screen.getByPlaceholderText(SIGN_UP_COPY.namePlaceholder), {
      target: { value: 'A' },
    });
    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.nextLabel }));
    expect(screen.getByRole('alert').textContent).toBe(AUTH_VALIDATION_ERRORS.nameLength);

    fireEvent.change(screen.getByPlaceholderText(SIGN_UP_COPY.namePlaceholder), {
      target: { value: 'Alex Developer' },
    });
    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.nextLabel }));
    expect(screen.getByRole('alert').textContent).toBe(AUTH_VALIDATION_ERRORS.invalidEmail);

    fireEvent.change(screen.getByPlaceholderText(SIGN_UP_COPY.emailPlaceholder), {
      target: { value: 'alex@loglens.dev' },
    });
    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.nextLabel }));

    await waitFor(() => {
      expect(screen.getAllByRole('alert')[0]?.textContent).toBe(
        'An account with this email already exists. Please try Sign in.',
      );
    });
    expect(screen.queryByPlaceholderText(SIGN_UP_COPY.passwordPlaceholder)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.nextLabel }));

    await waitFor(() => {
      expect(screen.getByPlaceholderText(SIGN_UP_COPY.passwordPlaceholder)).toBeDefined();
    });

    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.backLabel }));
    expect(screen.getByPlaceholderText(SIGN_UP_COPY.namePlaceholder)).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.nextLabel }));
    await waitFor(() => {
      expect(screen.getByPlaceholderText(SIGN_UP_COPY.passwordPlaceholder)).toBeDefined();
    });
    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.submitLabel }));
    expect(screen.getAllByRole('alert')[0]?.textContent).toBe(
      AUTH_VALIDATION_ERRORS.passwordMinLength,
    );

    fireEvent.change(screen.getByPlaceholderText(SIGN_UP_COPY.passwordPlaceholder), {
      target: { value: '😀'.repeat(25) },
    });
    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.submitLabel }));
    expect(screen.getAllByRole('alert')[0]?.textContent).toBe(
      AUTH_VALIDATION_ERRORS.passwordMaxBytes,
    );

    fireEvent.change(screen.getByPlaceholderText(SIGN_UP_COPY.passwordPlaceholder), {
      target: { value: 'Password123!' },
    });
    fireEvent.change(screen.getByPlaceholderText(SIGN_UP_COPY.confirmPasswordPlaceholder), {
      target: { value: 'Different123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.submitLabel }));
    expect(screen.getAllByRole('alert')[0]?.textContent).toBe(
      AUTH_VALIDATION_ERRORS.passwordMismatch,
    );

    const pwdInput = screen.getByPlaceholderText<HTMLInputElement>(
      SIGN_UP_COPY.passwordPlaceholder,
    );
    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.showPasswordLabel }));
    expect(pwdInput.type).toBe('text');
  });

  it('submits registration and handles onError, onSuccess, and Sign In tab switch', async () => {
    jest.spyOn(authApi, 'checkEmail').mockResolvedValue({ message: 'Email is available' });
    const registerSpy = jest.spyOn(authApi, 'register');
    registerSpy.mockRejectedValueOnce(new Error('Email is already registered'));

    renderWithProviders(<SignUpContainer />);

    fireEvent.change(screen.getByPlaceholderText(SIGN_UP_COPY.namePlaceholder), {
      target: { value: 'Alex Developer' },
    });
    fireEvent.change(screen.getByPlaceholderText(SIGN_UP_COPY.emailPlaceholder), {
      target: { value: 'alex@loglens.dev' },
    });
    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.nextLabel }));

    await waitFor(() => {
      expect(screen.getByPlaceholderText(SIGN_UP_COPY.passwordPlaceholder)).toBeDefined();
    });

    fireEvent.change(screen.getByPlaceholderText(SIGN_UP_COPY.passwordPlaceholder), {
      target: { value: 'Password123!' },
    });
    fireEvent.change(screen.getByPlaceholderText(SIGN_UP_COPY.confirmPasswordPlaceholder), {
      target: { value: 'Password123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.submitLabel }));

    await waitFor(() => {
      expect(screen.getAllByRole('alert')[0]?.textContent).toBe('Email is already registered');
    });

    registerSpy.mockResolvedValueOnce({
      token: 'jwt-token',
      refreshToken: 'refresh-token',
      user: {
        id: 'u1',
        email: 'alex@loglens.dev',
        name: 'Alex Developer',
        role: 'USER',
        isActive: true,
        lastLoginAt: null,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.submitLabel }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(APP_ROUTES.dashboard);
    });

    fireEvent.click(screen.getByRole('tab', { name: AUTH_TABS_COPY.signInTab }));
    expect(mockNavigate).toHaveBeenCalledWith(APP_ROUTES.login, { replace: true });

    fireEvent.click(screen.getByRole('button', { name: AUTH_LAYOUT_COPY.topBackAriaLabel }));
    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });
});
