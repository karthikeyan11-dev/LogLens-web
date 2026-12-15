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
import { SignUpForm } from '@/components/auth/SignUpForm';
import { OTP_RESEND_COOLDOWN_SECONDS, SIGN_UP_COPY } from '@/constants/auth';
import { APP_ROUTES } from '@/constants/routes';
import { TOAST_MESSAGES } from '@/constants/toast';
import { useAuth } from '@/hooks/useAuth';
import {
  useRegisterMutation,
  useSendSignupOtpMutation,
  useVerifySignupOtpMutation,
} from '@/hooks/useAuthMutations';
import { useCooldownTimer } from '@/hooks/useCooldownTimer';
import { useToast } from '@/hooks/useToast';
import {
  validateEmail,
  validateFullName,
  validateNewPassword,
  validateOtpCode,
  validatePasswordMatch,
} from '@/utils/authValidation';

export function SignUpContainer(): ReactElement {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const { showSuccess, showError } = useToast();
  const cooldown = useCooldownTimer();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [verificationToken, setVerificationToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    document.title = SIGN_UP_COPY.documentTitle;
  }, []);

  const sendOtpMutation = useSendSignupOtpMutation({
    onSuccess: () => {
      setErrorMessage(null);
      cooldown.startCooldown(OTP_RESEND_COOLDOWN_SECONDS);
      showSuccess(TOAST_MESSAGES.signupOtpSentSuccess);
      setStep(2);
    },
    onError: (message) => {
      setErrorMessage(message);
      showError(message);
    },
  });

  const verifyOtpMutation = useVerifySignupOtpMutation({
    onSuccess: (data) => {
      setErrorMessage(null);
      setVerificationToken(data.verificationToken);
      showSuccess(TOAST_MESSAGES.signupEmailVerifiedSuccess);
      setStep(3);
    },
    onError: (message) => {
      setErrorMessage(message);
      showError(message);
    },
  });

  const registerMutation = useRegisterMutation({
    onSuccess: (data) => {
      setSession(data.token, data.refreshToken, data.user);
      showSuccess(TOAST_MESSAGES.signUpSuccess);
      void navigate(APP_ROUTES.dashboard);
    },
    onError: (message) => {
      setErrorMessage(message);
      showError(message);
    },
  });

  const handleNameChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
    setErrorMessage(null);
  }, []);

  const handleEmailChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
    setErrorMessage(null);
  }, []);

  const handleOtpChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setOtp(event.target.value);
    setErrorMessage(null);
  }, []);

  const handlePasswordChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
    setErrorMessage(null);
  }, []);

  const handleConfirmPasswordChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setConfirmPassword(event.target.value);
    setErrorMessage(null);
  }, []);

  const handleTogglePassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleNextStep = useCallback(() => {
    const nameError = validateFullName(name);
    if (nameError) {
      setErrorMessage(nameError);
      return;
    }

    const emailError = validateEmail(email);
    if (emailError) {
      setErrorMessage(emailError);
      return;
    }

    setOtp('');
    setVerificationToken('');
    sendOtpMutation.mutate({ name: name.trim(), email: email.trim() });
  }, [name, email, sendOtpMutation]);

  const handleVerifyOtp = useCallback(() => {
    const otpError = validateOtpCode(otp);
    if (otpError) {
      setErrorMessage(otpError);
      return;
    }

    verifyOtpMutation.mutate({ email: email.trim(), otp: otp.trim() });
  }, [email, otp, verifyOtpMutation]);

  const handleResendOtp = useCallback(() => {
    setVerificationToken('');
    sendOtpMutation.mutate({ name: name.trim(), email: email.trim() });
  }, [email, name, sendOtpMutation]);

  const handlePrevStep = useCallback(() => {
    setErrorMessage(null);
    setOtp('');
    setVerificationToken('');
    setStep(1);
  }, []);

  const handleSubmit = useCallback(
    (event: SyntheticEvent<HTMLFormElement>) => {
      event.preventDefault();

      const passwordError = validateNewPassword(password);
      if (passwordError) {
        setErrorMessage(passwordError);
        return;
      }

      const mismatchError = validatePasswordMatch(password, confirmPassword);
      if (mismatchError) {
        setErrorMessage(mismatchError);
        return;
      }

      registerMutation.mutate({
        name: name.trim(),
        email: email.trim(),
        password,
        verificationToken,
      });
    },
    [name, email, password, confirmPassword, verificationToken, registerMutation],
  );

  const handleSwitchToSignIn = useCallback(() => {
    void navigate(APP_ROUTES.login);
  }, [navigate]);

  const handleTopBack = useCallback(() => {
    void navigate(APP_ROUTES.home);
  }, [navigate]);

  const isSubmitting =
    sendOtpMutation.isPending || verifyOtpMutation.isPending || registerMutation.isPending;

  return (
    <AuthSplitLayout onTopBack={handleTopBack}>
      <SignUpForm
        step={step}
        name={name}
        email={email}
        otp={otp}
        password={password}
        confirmPassword={confirmPassword}
        showPassword={showPassword}
        resendCooldownSeconds={cooldown.remainingSeconds}
        errorMessage={errorMessage}
        isSubmitting={isSubmitting}
        onNameChange={handleNameChange}
        onEmailChange={handleEmailChange}
        onOtpChange={handleOtpChange}
        onPasswordChange={handlePasswordChange}
        onConfirmPasswordChange={handleConfirmPasswordChange}
        onTogglePassword={handleTogglePassword}
        onNextStep={handleNextStep}
        onVerifyOtp={handleVerifyOtp}
        onResendOtp={handleResendOtp}
        onPrevStep={handlePrevStep}
        onSubmit={handleSubmit}
        onSwitchToSignIn={handleSwitchToSignIn}
      />
    </AuthSplitLayout>
  );
}
