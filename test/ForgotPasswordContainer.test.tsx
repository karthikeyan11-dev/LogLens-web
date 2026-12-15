import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';

import { authApi } from '@/api/client';
import {
  AUTH_VALIDATION_ERRORS,
  FORGOT_PASSWORD_COPY,
  OTP_RESEND_COOLDOWN_SECONDS,
} from '@/constants/auth';
import { APP_ROUTES } from '@/constants/routes';
import { ForgotPasswordContainer } from '@/containers/auth/ForgotPasswordContainer';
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
        <MemoryRouter>{ui}</MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  );
};

describe('ForgotPasswordContainer', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockNavigate.mockReset();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('completes the 4-step forgot password, OTP, reset, and done flow', async () => {
    const forgotSpy = jest.spyOn(authApi, 'requestPasswordReset');
    const verifySpy = jest.spyOn(authApi, 'verifyOtp');
    const resetSpy = jest.spyOn(authApi, 'resetPassword');

    renderWithProviders(<ForgotPasswordContainer />);

    // Back from step 1 navigates to login
    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.backLabel }));
    expect(mockNavigate).toHaveBeenCalledWith(APP_ROUTES.login);

    // Step 1: Email validation + error + success
    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.sendOtpLabel }));
    expect(screen.getByRole('alert').textContent).toBe(AUTH_VALIDATION_ERRORS.invalidEmail);

    fireEvent.change(screen.getByPlaceholderText(FORGOT_PASSWORD_COPY.emailPlaceholder), {
      target: { value: 'dev@loglens.dev' },
    });
    forgotSpy.mockRejectedValueOnce(new Error('Rate limited'));
    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.sendOtpLabel }));
    await waitFor(() => {
      expect(screen.getAllByRole('alert')[0]?.textContent).toBe('Rate limited');
    });

    forgotSpy.mockResolvedValueOnce({ message: 'OTP sent' });
    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.sendOtpLabel }));
    await waitFor(() => {
      expect(screen.getByPlaceholderText(FORGOT_PASSWORD_COPY.otpPlaceholder)).toBeDefined();
    });

    // Step 2: Back to step 1 and forward again, resend + OTP validation + error + success
    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.backLabel }));
    expect(screen.getByPlaceholderText(FORGOT_PASSWORD_COPY.emailPlaceholder)).toBeDefined();

    forgotSpy.mockResolvedValueOnce({ message: 'OTP sent' });
    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.sendOtpLabel }));
    await waitFor(() => {
      expect(screen.getByPlaceholderText(FORGOT_PASSWORD_COPY.otpPlaceholder)).toBeDefined();
    });

    for (let s = 0; s < OTP_RESEND_COOLDOWN_SECONDS; s += 1) {
      act(() => {
        jest.advanceTimersByTime(1000);
      });
    }

    forgotSpy.mockResolvedValueOnce({ message: 'OTP resent' });
    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.resendOtpLabel }));
    await waitFor(() => {
      expect(screen.getAllByRole('status')[0]?.textContent).toBe('OTP resent');
    });

    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.verifyOtpLabel }));
    expect(screen.getAllByRole('alert')[0]?.textContent).toBe(AUTH_VALIDATION_ERRORS.invalidOtp);

    fireEvent.change(screen.getByPlaceholderText(FORGOT_PASSWORD_COPY.otpPlaceholder), {
      target: { value: '123456' },
    });
    verifySpy.mockRejectedValueOnce(new Error('Invalid OTP'));
    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.verifyOtpLabel }));
    await waitFor(() => {
      expect(screen.getAllByRole('alert')[0]?.textContent).toBe('Invalid OTP');
    });

    const resetToken = 'a'.repeat(64);
    verifySpy.mockResolvedValueOnce({ message: 'OTP verified', resetToken });
    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.verifyOtpLabel }));
    await waitFor(() => {
      expect(
        screen.getByPlaceholderText(FORGOT_PASSWORD_COPY.newPasswordPlaceholder),
      ).toBeDefined();
    });

    // Step 3: Toggle password + validation + mismatch + error + success -> Step 4 Done
    const pwdInput = screen.getByPlaceholderText<HTMLInputElement>(
      FORGOT_PASSWORD_COPY.newPasswordPlaceholder,
    );
    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.showPasswordLabel }));
    expect(pwdInput.type).toBe('text');

    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.resetSubmitLabel }));
    expect(screen.getAllByRole('alert')[0]?.textContent).toBe(
      AUTH_VALIDATION_ERRORS.passwordMinLength,
    );

    fireEvent.change(pwdInput, {
      target: { value: 'NewPassword123!' },
    });
    fireEvent.change(screen.getByPlaceholderText(FORGOT_PASSWORD_COPY.confirmPasswordPlaceholder), {
      target: { value: 'Mismatch123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.resetSubmitLabel }));
    expect(screen.getAllByRole('alert')[0]?.textContent).toBe(
      AUTH_VALIDATION_ERRORS.passwordMismatch,
    );

    fireEvent.change(screen.getByPlaceholderText(FORGOT_PASSWORD_COPY.confirmPasswordPlaceholder), {
      target: { value: 'NewPassword123!' },
    });
    resetSpy.mockRejectedValueOnce(new Error('Reset failed'));
    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.resetSubmitLabel }));
    await waitFor(() => {
      expect(screen.getAllByRole('alert')[0]?.textContent).toBe('Reset failed');
    });

    resetSpy.mockResolvedValueOnce({ message: 'Updated' });
    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.resetSubmitLabel }));
    await waitFor(() => {
      expect(screen.getAllByRole('status')[0]?.textContent).toBe(FORGOT_PASSWORD_COPY.doneMessage);
    });
    expect(resetSpy).toHaveBeenLastCalledWith(
      { resetToken, newPassword: 'NewPassword123!' },
      expect.anything(),
    );

    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.backToSignInLabel }));
    expect(mockNavigate).toHaveBeenCalledWith(APP_ROUTES.login);
  });

  it('guards against missing reset token on password reset submit', async () => {
    jest.spyOn(authApi, 'checkEmail').mockResolvedValueOnce({ message: 'Exists' });
    jest.spyOn(authApi, 'requestPasswordReset').mockResolvedValueOnce({ message: 'Sent' });
    jest.spyOn(authApi, 'verifyOtp').mockResolvedValueOnce({ message: 'Verified', resetToken: '' });

    renderWithProviders(<ForgotPasswordContainer />);

    fireEvent.change(screen.getByPlaceholderText(FORGOT_PASSWORD_COPY.emailPlaceholder), {
      target: { value: 'dev@loglens.dev' },
    });
    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.sendOtpLabel }));
    await waitFor(() => {
      expect(screen.getByPlaceholderText(FORGOT_PASSWORD_COPY.otpPlaceholder)).toBeDefined();
    });

    fireEvent.change(screen.getByPlaceholderText(FORGOT_PASSWORD_COPY.otpPlaceholder), {
      target: { value: '123456' },
    });
    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.verifyOtpLabel }));
    await waitFor(() => {
      expect(
        screen.getByPlaceholderText(FORGOT_PASSWORD_COPY.newPasswordPlaceholder),
      ).toBeDefined();
    });

    fireEvent.change(screen.getByPlaceholderText(FORGOT_PASSWORD_COPY.newPasswordPlaceholder), {
      target: { value: 'NewPassword123!' },
    });
    fireEvent.change(screen.getByPlaceholderText(FORGOT_PASSWORD_COPY.confirmPasswordPlaceholder), {
      target: { value: 'NewPassword123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: FORGOT_PASSWORD_COPY.resetSubmitLabel }));
    expect(screen.getAllByRole('alert')[0]?.textContent).toBe(
      AUTH_VALIDATION_ERRORS.missingResetToken,
    );
  });
});
