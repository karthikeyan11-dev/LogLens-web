import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';

import { authApi } from '@/api/client';
import {
  AUTH_LAYOUT_COPY,
  AUTH_TABS_COPY,
  AUTH_VALIDATION_ERRORS,
  OTP_RESEND_COOLDOWN_SECONDS,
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
    jest.useFakeTimers();
    mockNavigate.mockReset();
    localStorage.clear();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('validates step 1, step 2 OTP + 30s cooldown resend, and step 3 password rules', async () => {
    const sendOtpSpy = jest.spyOn(authApi, 'sendSignupOtp');
    sendOtpSpy.mockRejectedValueOnce(
      new Error('An account with this email already exists. Please try Sign in.'),
    );
    sendOtpSpy.mockResolvedValue({ message: 'Verification code sent to your email.' });

    const verifyOtpSpy = jest.spyOn(authApi, 'verifySignupOtp');
    verifyOtpSpy.mockRejectedValueOnce(new Error('Invalid or expired verification code'));
    verifyOtpSpy.mockResolvedValue({
      message: 'Email verified successfully',
      verificationToken: 'v'.repeat(64),
    });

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
    expect(screen.queryByPlaceholderText(SIGN_UP_COPY.otpPlaceholder)).toBeNull();

    // Advance to Step 2 (OTP verification)
    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.nextLabel }));
    await waitFor(() => {
      expect(screen.getByPlaceholderText(SIGN_UP_COPY.otpPlaceholder)).toBeDefined();
    });

    // Back to Step 1 and forward again
    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.backLabel }));
    expect(screen.getByPlaceholderText(SIGN_UP_COPY.namePlaceholder)).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.nextLabel }));
    await waitFor(() => {
      expect(screen.getByPlaceholderText(SIGN_UP_COPY.otpPlaceholder)).toBeDefined();
    });

    // Resend disabled during 30s cooldown, then enabled after 30s
    expect(
      screen.getByRole<HTMLButtonElement>('button', {
        name: new RegExp(SIGN_UP_COPY.resendCooldownPrefix, 'i'),
      }).disabled,
    ).toBe(true);

    for (let s = 0; s < OTP_RESEND_COOLDOWN_SECONDS; s += 1) {
      act(() => {
        jest.advanceTimersByTime(1000);
      });
    }

    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.resendOtpLabel }));
    await waitFor(() => {
      expect(sendOtpSpy).toHaveBeenCalledTimes(4);
    });

    // OTP validation + API error + success -> Step 3
    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.verifyOtpLabel }));
    expect(screen.getAllByRole('alert')[0]?.textContent).toBe(AUTH_VALIDATION_ERRORS.invalidOtp);

    fireEvent.change(screen.getByPlaceholderText(SIGN_UP_COPY.otpPlaceholder), {
      target: { value: '123456' },
    });
    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.verifyOtpLabel }));
    await waitFor(() => {
      expect(screen.getAllByRole('alert')[0]?.textContent).toBe(
        'Invalid or expired verification code',
      );
    });

    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.verifyOtpLabel }));
    await waitFor(() => {
      expect(screen.getByPlaceholderText(SIGN_UP_COPY.passwordPlaceholder)).toBeDefined();
    });

    // Step 3: Password validation + toggle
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

  it('submits verified registration with verificationToken and handles errors, success, and navigation', async () => {
    jest.useRealTimers();
    const verificationToken = 'v'.repeat(64);
    jest
      .spyOn(authApi, 'sendSignupOtp')
      .mockResolvedValue({ message: 'Verification code sent to your email.' });
    jest.spyOn(authApi, 'verifySignupOtp').mockResolvedValue({
      message: 'Email verified successfully',
      verificationToken,
    });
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
      expect(screen.getByPlaceholderText(SIGN_UP_COPY.otpPlaceholder)).toBeDefined();
    });

    fireEvent.change(screen.getByPlaceholderText(SIGN_UP_COPY.otpPlaceholder), {
      target: { value: '654321' },
    });
    fireEvent.click(screen.getByRole('button', { name: SIGN_UP_COPY.verifyOtpLabel }));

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
    expect(registerSpy).toHaveBeenLastCalledWith(
      {
        name: 'Alex Developer',
        email: 'alex@loglens.dev',
        password: 'Password123!',
        verificationToken,
      },
      expect.anything(),
    );

    fireEvent.click(screen.getByRole('tab', { name: AUTH_TABS_COPY.signInTab }));
    expect(mockNavigate).toHaveBeenCalledWith(APP_ROUTES.login);

    fireEvent.click(screen.getByRole('button', { name: AUTH_LAYOUT_COPY.topBackAriaLabel }));
    expect(mockNavigate).toHaveBeenCalledWith(APP_ROUTES.home);
  });
});
