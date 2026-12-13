import {
  type ChangeEvent,
  type ReactElement,
  type SyntheticEvent,
  useCallback,
  useEffect,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';

import { AuthSplitLayout } from '@/components/auth/AuthSplitLayout';
import { VerifyOtpForm } from '@/components/auth/VerifyOtpForm';
import { VERIFY_OTP_COPY } from '@/constants/auth';
import { APP_ROUTES } from '@/constants/routes';
import { useForgotPasswordMutation, useVerifyOtpMutation } from '@/hooks/useAuthMutations';
import { useToast } from '@/hooks/useToast';
import { validateEmail, validateOtpCode } from '@/utils/authValidation';

export function VerifyOtpContainer(): ReactElement {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    document.title = VERIFY_OTP_COPY.documentTitle;
  }, []);

  const verifyOtpMutation = useVerifyOtpMutation({
    onSuccess: () => {
      setErrorMessage(null);
      setSuccessMessage(VERIFY_OTP_COPY.verifiedMessage);
      showSuccess(VERIFY_OTP_COPY.verifiedMessage);
      void navigate(APP_ROUTES.login);
    },
    onError: (message) => {
      setSuccessMessage(null);
      setErrorMessage(message);
      showError(message);
    },
  });

  const resendMutation = useForgotPasswordMutation({
    onSuccess: (data) => {
      setErrorMessage(null);
      setSuccessMessage(data.message);
      showSuccess(data.message);
    },
    onError: (message) => {
      setSuccessMessage(null);
      setErrorMessage(message);
      showError(message);
    },
  });

  const handleEmailChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
    setErrorMessage(null);
  }, []);

  const handleOtpChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setOtp(event.target.value);
    setErrorMessage(null);
  }, []);

  const handleSubmit = useCallback(
    (event: SyntheticEvent<HTMLFormElement>) => {
      event.preventDefault();
      setSuccessMessage(null);

      const emailError = validateEmail(email);
      if (emailError) {
        setErrorMessage(emailError);
        return;
      }

      const otpError = validateOtpCode(otp);
      if (otpError) {
        setErrorMessage(otpError);
        return;
      }

      verifyOtpMutation.mutate({ email: email.trim(), otp: otp.trim() });
    },
    [email, otp, verifyOtpMutation],
  );

  const handleResendOtp = useCallback(() => {
    setSuccessMessage(null);
    const emailError = validateEmail(email);
    if (emailError) {
      setErrorMessage(emailError);
      return;
    }
    resendMutation.mutate({ email: email.trim() });
  }, [email, resendMutation]);

  const handleBackToSignIn = useCallback(() => {
    void navigate(APP_ROUTES.login);
  }, [navigate]);

  return (
    <AuthSplitLayout onTopBack={handleBackToSignIn}>
      <VerifyOtpForm
        email={email}
        otp={otp}
        errorMessage={errorMessage}
        successMessage={successMessage}
        isSubmitting={verifyOtpMutation.isPending || resendMutation.isPending}
        onEmailChange={handleEmailChange}
        onOtpChange={handleOtpChange}
        onSubmit={handleSubmit}
        onResendOtp={handleResendOtp}
        onBackToSignIn={handleBackToSignIn}
      />
    </AuthSplitLayout>
  );
}
