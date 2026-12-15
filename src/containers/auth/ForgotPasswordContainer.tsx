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
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';
import {
  AUTH_VALIDATION_ERRORS,
  FORGOT_PASSWORD_COPY,
  OTP_RESEND_COOLDOWN_SECONDS,
} from '@/constants/auth';
import { APP_ROUTES } from '@/constants/routes';
import { TOAST_MESSAGES } from '@/constants/toast';
import {
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useVerifyOtpMutation,
} from '@/hooks/useAuthMutations';
import { useCooldownTimer } from '@/hooks/useCooldownTimer';
import { useToast } from '@/hooks/useToast';
import {
  validateEmail,
  validateNewPassword,
  validateOtpCode,
  validatePasswordMatch,
} from '@/utils/authValidation';

export function ForgotPasswordContainer(): ReactElement {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const cooldown = useCooldownTimer();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    document.title = FORGOT_PASSWORD_COPY.documentTitle;
  }, []);

  const forgotMutation = useForgotPasswordMutation({
    onSuccess: (data) => {
      setErrorMessage(null);
      setInfoMessage(data.message);
      cooldown.startCooldown(OTP_RESEND_COOLDOWN_SECONDS);
      showSuccess(data.message);
      setStep(2);
    },
    onError: (message) => {
      setInfoMessage(null);
      setErrorMessage(message);
      showError(message);
    },
  });

  const verifyOtpMutation = useVerifyOtpMutation({
    onSuccess: (data) => {
      setErrorMessage(null);
      setInfoMessage(null);
      setResetToken(data.resetToken);
      showSuccess(TOAST_MESSAGES.otpVerifiedSuccess);
      setStep(3);
    },
    onError: (message) => {
      setInfoMessage(null);
      setErrorMessage(message);
      showError(message);
    },
  });

  const resetMutation = useResetPasswordMutation({
    onSuccess: () => {
      setErrorMessage(null);
      setInfoMessage(null);
      setResetToken('');
      showSuccess(TOAST_MESSAGES.passwordResetSuccess);
      setStep(4);
    },
    onError: (message) => {
      setInfoMessage(null);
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

  const handleNewPasswordChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setNewPassword(event.target.value);
    setErrorMessage(null);
  }, []);

  const handleConfirmPasswordChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setConfirmPassword(event.target.value);
    setErrorMessage(null);
  }, []);

  const handleTogglePassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleResendOtp = useCallback(() => {
    setResetToken('');
    forgotMutation.mutate({ email: email.trim() });
  }, [email, forgotMutation]);

  const handleBack = useCallback(() => {
    setErrorMessage(null);
    setInfoMessage(null);
    setResetToken('');
    if (step === 1 || step === 4) {
      void navigate(APP_ROUTES.login);
      return;
    }
    setStep((prev) => (prev - 1) as 1 | 2);
  }, [step, navigate]);

  const handleBackToSignIn = useCallback(() => {
    void navigate(APP_ROUTES.login);
  }, [navigate]);

  const handleSubmit = useCallback(
    (event: SyntheticEvent<HTMLFormElement>) => {
      event.preventDefault();
      setInfoMessage(null);

      if (step === 1) {
        const emailError = validateEmail(email);
        if (emailError) {
          setErrorMessage(emailError);
          return;
        }
        forgotMutation.mutate({ email: email.trim() });
        return;
      }

      if (step === 2) {
        const otpError = validateOtpCode(otp);
        if (otpError) {
          setErrorMessage(otpError);
          return;
        }
        verifyOtpMutation.mutate({ email: email.trim(), otp: otp.trim() });
        return;
      }

      const passwordError = validateNewPassword(newPassword);
      if (passwordError) {
        setErrorMessage(passwordError);
        return;
      }

      const mismatchError = validatePasswordMatch(newPassword, confirmPassword);
      if (mismatchError) {
        setErrorMessage(mismatchError);
        return;
      }

      if (resetToken.length === 0) {
        setErrorMessage(AUTH_VALIDATION_ERRORS.missingResetToken);
        return;
      }

      resetMutation.mutate({
        resetToken,
        newPassword,
      });
    },
    [
      step,
      email,
      otp,
      resetToken,
      newPassword,
      confirmPassword,
      forgotMutation,
      verifyOtpMutation,
      resetMutation,
    ],
  );

  const isSubmitting =
    forgotMutation.isPending || verifyOtpMutation.isPending || resetMutation.isPending;

  return (
    <AuthSplitLayout onTopBack={handleBack}>
      <ForgotPasswordForm
        step={step}
        email={email}
        otp={otp}
        newPassword={newPassword}
        confirmPassword={confirmPassword}
        showPassword={showPassword}
        resendCooldownSeconds={cooldown.remainingSeconds}
        errorMessage={errorMessage}
        infoMessage={infoMessage}
        isSubmitting={isSubmitting}
        onEmailChange={handleEmailChange}
        onOtpChange={handleOtpChange}
        onNewPasswordChange={handleNewPasswordChange}
        onConfirmPasswordChange={handleConfirmPasswordChange}
        onTogglePassword={handleTogglePassword}
        onSubmit={handleSubmit}
        onResendOtp={handleResendOtp}
        onBack={handleBack}
        onBackToSignIn={handleBackToSignIn}
      />
    </AuthSplitLayout>
  );
}
