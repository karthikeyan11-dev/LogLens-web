import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';

import { authApi } from '@/api/client';
import { AUTH_VALIDATION_ERRORS, VERIFY_OTP_COPY } from '@/constants/auth';
import { APP_ROUTES } from '@/constants/routes';
import { VerifyOtpContainer } from '@/containers/auth/VerifyOtpContainer';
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

describe('VerifyOtpContainer', () => {
  beforeEach(() => {
    mockNavigate.mockReset();
  });

  it('validates email/OTP, handles verify and resend mutations, and navigates back to login', async () => {
    const verifySpy = jest.spyOn(authApi, 'verifyOtp');
    const resendSpy = jest.spyOn(authApi, 'requestPasswordReset');

    renderWithProviders(<VerifyOtpContainer />);

    fireEvent.click(screen.getByRole('button', { name: VERIFY_OTP_COPY.submitLabel }));
    expect(screen.getByRole('alert').textContent).toBe(AUTH_VALIDATION_ERRORS.invalidEmail);

    fireEvent.click(screen.getByRole('button', { name: VERIFY_OTP_COPY.resendLabel }));
    expect(screen.getByRole('alert').textContent).toBe(AUTH_VALIDATION_ERRORS.invalidEmail);

    fireEvent.change(screen.getByPlaceholderText(VERIFY_OTP_COPY.emailPlaceholder), {
      target: { value: 'dev@loglens.dev' },
    });

    resendSpy.mockRejectedValueOnce(new Error('Resend failed'));
    fireEvent.click(screen.getByRole('button', { name: VERIFY_OTP_COPY.resendLabel }));
    await waitFor(() => {
      expect(screen.getAllByRole('alert')[0]?.textContent).toBe('Resend failed');
    });

    resendSpy.mockResolvedValueOnce({ message: 'Code sent' });
    fireEvent.click(screen.getByRole('button', { name: VERIFY_OTP_COPY.resendLabel }));
    await waitFor(() => {
      expect(screen.getAllByRole('status')[0]?.textContent).toBe('Code sent');
    });

    fireEvent.click(screen.getByRole('button', { name: VERIFY_OTP_COPY.submitLabel }));
    expect(screen.getAllByRole('alert')[0]?.textContent).toBe(AUTH_VALIDATION_ERRORS.invalidOtp);

    fireEvent.change(screen.getByPlaceholderText(VERIFY_OTP_COPY.otpPlaceholder), {
      target: { value: '654321' },
    });
    verifySpy.mockRejectedValueOnce(new Error('Expired OTP'));
    fireEvent.click(screen.getByRole('button', { name: VERIFY_OTP_COPY.submitLabel }));
    await waitFor(() => {
      expect(screen.getAllByRole('alert')[0]?.textContent).toBe('Expired OTP');
    });

    verifySpy.mockResolvedValueOnce({ message: 'Verified', resetToken: 'a'.repeat(64) });
    fireEvent.click(screen.getByRole('button', { name: VERIFY_OTP_COPY.submitLabel }));
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(APP_ROUTES.login);
    });

    fireEvent.click(screen.getByRole('button', { name: VERIFY_OTP_COPY.backLabel }));
    expect(mockNavigate).toHaveBeenCalledWith(APP_ROUTES.login);
  });
});
