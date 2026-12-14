import {
  type ChangeEvent,
  type ReactElement,
  type SyntheticEvent,
  useCallback,
  useEffect,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';

import { UserProfileRoleEnum } from '@/api/sdk';
import { AuthSplitLayout } from '@/components/auth/AuthSplitLayout';
import { SignInForm } from '@/components/auth/SignInForm';
import { SIGN_IN_COPY } from '@/constants/auth';
import { APP_ROUTES } from '@/constants/routes';
import { TOAST_MESSAGES } from '@/constants/toast';
import { useAuth } from '@/hooks/useAuth';
import { useLoginMutation } from '@/hooks/useAuthMutations';
import { useToast } from '@/hooks/useToast';
import { validateEmail, validateLoginPassword } from '@/utils/authValidation';

export function SignInContainer(): ReactElement {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const { showSuccess, showError } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    document.title = SIGN_IN_COPY.documentTitle;
  }, []);

  const loginMutation = useLoginMutation({
    onSuccess: (data) => {
      setSession(data.token, data.refreshToken, data.user);
      showSuccess(TOAST_MESSAGES.signInSuccess);
      const targetRoute =
        data.user.role === UserProfileRoleEnum.SuperAdmin
          ? APP_ROUTES.dashboardAdmin
          : APP_ROUTES.dashboard;
      void navigate(targetRoute);
    },
    onError: (message) => {
      setErrorMessage(message);
      showError(message);
    },
  });

  const handleEmailChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
    setErrorMessage(null);
  }, []);

  const handlePasswordChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
    setErrorMessage(null);
  }, []);

  const handleTogglePassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleSubmit = useCallback(
    (event: SyntheticEvent<HTMLFormElement>) => {
      event.preventDefault();

      const emailError = validateEmail(email);
      if (emailError) {
        setErrorMessage(emailError);
        return;
      }

      const passwordError = validateLoginPassword(password);
      if (passwordError) {
        setErrorMessage(passwordError);
        return;
      }

      loginMutation.mutate({ email: email.trim(), password });
    },
    [email, password, loginMutation],
  );

  const handleSwitchToSignUp = useCallback(() => {
    void navigate(APP_ROUTES.register, { replace: true });
  }, [navigate]);

  const handleForgotPassword = useCallback(() => {
    void navigate(APP_ROUTES.forgotPassword);
  }, [navigate]);

  const handleTopBack = useCallback(() => {
    void navigate(-1);
  }, [navigate]);

  return (
    <AuthSplitLayout onTopBack={handleTopBack}>
      <SignInForm
        email={email}
        password={password}
        showPassword={showPassword}
        errorMessage={errorMessage}
        isSubmitting={loginMutation.isPending}
        onEmailChange={handleEmailChange}
        onPasswordChange={handlePasswordChange}
        onTogglePassword={handleTogglePassword}
        onSubmit={handleSubmit}
        onSwitchToSignUp={handleSwitchToSignUp}
        onForgotPassword={handleForgotPassword}
      />
    </AuthSplitLayout>
  );
}
