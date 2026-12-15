import { ArrowRight, Lock, Mail } from 'lucide-react';
import type { ChangeEvent, ReactElement, SyntheticEvent } from 'react';

import { AuthModeTabs } from '@/components/auth/AuthModeTabs';
import { AuthUnderlineInput } from '@/components/auth/AuthUnderlineInput';
import { AppButton } from '@/components/common/AppButton';
import { SIGN_IN_COPY } from '@/constants/auth';

export type SignInFormProps = {
  readonly email: string;
  readonly password: string;
  readonly showPassword: boolean;
  readonly errorMessage: string | null;
  readonly isSubmitting: boolean;
  readonly onEmailChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly onPasswordChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly onTogglePassword: () => void;
  readonly onSubmit: (event: SyntheticEvent<HTMLFormElement>) => void;
  readonly onSwitchToSignUp: () => void;
  readonly onForgotPassword: () => void;
};

export function SignInForm({
  email,
  password,
  showPassword,
  errorMessage,
  isSubmitting,
  onEmailChange,
  onPasswordChange,
  onTogglePassword,
  onSubmit,
  onSwitchToSignUp,
  onForgotPassword,
}: SignInFormProps): ReactElement {
  return (
    <div>
      <h2 className="text-light-ink text-xl font-bold tracking-tight sm:text-2xl">
        {SIGN_IN_COPY.heading}
      </h2>
      <p className="text-light-ink-muted mt-2 mb-7 text-sm leading-relaxed sm:text-base">
        {SIGN_IN_COPY.subtitle}
      </p>

      <AuthModeTabs
        activeTab="signin"
        onSelectSignIn={() => undefined}
        onSelectSignUp={onSwitchToSignUp}
      />

      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <AuthUnderlineInput
          id="signin-email"
          name="email"
          label={SIGN_IN_COPY.emailLabel}
          type="email"
          value={email}
          placeholder={SIGN_IN_COPY.emailPlaceholder}
          autoComplete="email"
          disabled={isSubmitting}
          leadingIcon={<Mail className="h-5 w-5" />}
          onChange={onEmailChange}
        />

        <AuthUnderlineInput
          id="signin-password"
          name="password"
          label={SIGN_IN_COPY.passwordLabel}
          type="password"
          value={password}
          placeholder={SIGN_IN_COPY.passwordPlaceholder}
          autoComplete="current-password"
          disabled={isSubmitting}
          leadingIcon={<Lock className="h-5 w-5" />}
          onChange={onPasswordChange}
          showToggle
          isPasswordVisible={showPassword}
          toggleLabel={
            showPassword ? SIGN_IN_COPY.hidePasswordLabel : SIGN_IN_COPY.showPasswordLabel
          }
          onToggleVisibility={onTogglePassword}
        />

        {errorMessage ? (
          <p role="alert" className="text-danger text-sm font-medium">
            {errorMessage}
          </p>
        ) : null}

        <AppButton
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={isSubmitting}
          rightIcon={!isSubmitting ? <ArrowRight className="h-4 w-4" /> : undefined}
        >
          <span>{isSubmitting ? SIGN_IN_COPY.submittingLabel : SIGN_IN_COPY.submitLabel}</span>
        </AppButton>
      </form>

      <div className="mt-5 text-center">
        <AppButton variant="link" onClick={onForgotPassword} className="text-sm">
          {SIGN_IN_COPY.forgotAction}
        </AppButton>
      </div>
    </div>
  );
}
