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
import { SIGN_UP_COPY } from '@/constants/auth';
import { APP_ROUTES } from '@/constants/routes';
import { TOAST_MESSAGES } from '@/constants/toast';
import { useAuth } from '@/hooks/useAuth';
import { useCheckEmailMutation, useRegisterMutation } from '@/hooks/useAuthMutations';
import { useToast } from '@/hooks/useToast';
import {
  validateEmail,
  validateFullName,
  validateNewPassword,
  validatePasswordMatch,
} from '@/utils/authValidation';

export function SignUpContainer(): ReactElement {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const { showSuccess, showError } = useToast();

  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    document.title = SIGN_UP_COPY.documentTitle;
  }, []);

  const checkEmailMutation = useCheckEmailMutation({
    onSuccess: () => {
      setErrorMessage(null);
      setStep(2);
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

    checkEmailMutation.mutate({ email: email.trim() });
  }, [name, email, checkEmailMutation]);

  const handlePrevStep = useCallback(() => {
    setErrorMessage(null);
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
      });
    },
    [name, email, password, confirmPassword, registerMutation],
  );

  const handleSwitchToSignIn = useCallback(() => {
    void navigate(APP_ROUTES.login, { replace: true });
  }, [navigate]);

  const handleTopBack = useCallback(() => {
    void navigate(-1);
  }, [navigate]);

  return (
    <AuthSplitLayout onTopBack={handleTopBack}>
      <SignUpForm
        step={step}
        name={name}
        email={email}
        password={password}
        confirmPassword={confirmPassword}
        showPassword={showPassword}
        errorMessage={errorMessage}
        isSubmitting={checkEmailMutation.isPending || registerMutation.isPending}
        onNameChange={handleNameChange}
        onEmailChange={handleEmailChange}
        onPasswordChange={handlePasswordChange}
        onConfirmPasswordChange={handleConfirmPasswordChange}
        onTogglePassword={handleTogglePassword}
        onNextStep={handleNextStep}
        onPrevStep={handlePrevStep}
        onSubmit={handleSubmit}
        onSwitchToSignIn={handleSwitchToSignIn}
      />
    </AuthSplitLayout>
  );
}
