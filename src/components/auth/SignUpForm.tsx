import { ArrowRight, AtSign, Lock, ShieldCheck, User } from 'lucide-react';
import type { ChangeEvent, ReactElement, SyntheticEvent } from 'react';

import { AuthModeTabs } from '@/components/auth/AuthModeTabs';
import { AuthUnderlineInput } from '@/components/auth/AuthUnderlineInput';
import { AppButton } from '@/components/common/AppButton';
import { BackButton } from '@/components/common/BackButton';
import { SIGN_UP_COPY } from '@/constants/auth';

export type SignUpFormProps = {
  readonly step: 1 | 2 | 3;
  readonly name: string;
  readonly email: string;
  readonly otp: string;
  readonly password: string;
  readonly confirmPassword: string;
  readonly showPassword: boolean;
  readonly resendCooldownSeconds: number;
  readonly errorMessage: string | null;
  readonly isSubmitting: boolean;
  readonly onNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly onEmailChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly onOtpChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly onPasswordChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly onConfirmPasswordChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly onTogglePassword: () => void;
  readonly onNextStep: () => void;
  readonly onVerifyOtp: () => void;
  readonly onResendOtp: () => void;
  readonly onPrevStep: () => void;
  readonly onSubmit: (event: SyntheticEvent<HTMLFormElement>) => void;
  readonly onSwitchToSignIn: () => void;
};

export function SignUpForm({
  step,
  name,
  email,
  otp,
  password,
  confirmPassword,
  showPassword,
  resendCooldownSeconds,
  errorMessage,
  isSubmitting,
  onNameChange,
  onEmailChange,
  onOtpChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onTogglePassword,
  onNextStep,
  onVerifyOtp,
  onResendOtp,
  onPrevStep,
  onSubmit,
  onSwitchToSignIn,
}: SignUpFormProps): ReactElement {
  const stepTitle =
    step === 1
      ? SIGN_UP_COPY.step1Title
      : step === 2
        ? SIGN_UP_COPY.step2Title
        : SIGN_UP_COPY.step3Title;

  return (
    <div>
      <h2 className="text-light-ink text-xl font-bold tracking-tight sm:text-2xl">
        {SIGN_UP_COPY.heading}
      </h2>
      <p className="text-light-ink-muted mt-2 mb-7 text-sm leading-relaxed sm:text-base">
        {SIGN_UP_COPY.subtitle}
      </p>

      <AuthModeTabs
        activeTab="signup"
        onSelectSignIn={onSwitchToSignIn}
        onSelectSignUp={() => undefined}
      />

      {step > 1 ? (
        <div className="mb-4">
          <BackButton
            variant="inline"
            label={SIGN_UP_COPY.backLabel}
            disabled={isSubmitting}
            onClick={onPrevStep}
          />
        </div>
      ) : null}

      <p className="text-brand mb-5 text-sm font-bold">{stepTitle}</p>

      <form onSubmit={onSubmit} noValidate className="space-y-6">
        {step === 1 ? (
          <>
            <AuthUnderlineInput
              id="signup-name"
              name="name"
              label={SIGN_UP_COPY.nameLabel}
              required
              type="text"
              value={name}
              placeholder={SIGN_UP_COPY.namePlaceholder}
              autoComplete="name"
              disabled={isSubmitting}
              leadingIcon={<User className="h-5 w-5" />}
              onChange={onNameChange}
            />
            <AuthUnderlineInput
              id="signup-email"
              name="email"
              label={SIGN_UP_COPY.emailLabel}
              required
              type="email"
              value={email}
              placeholder={SIGN_UP_COPY.emailPlaceholder}
              autoComplete="email"
              disabled={isSubmitting}
              leadingIcon={<AtSign className="h-5 w-5" />}
              onChange={onEmailChange}
            />
          </>
        ) : null}

        {step === 2 ? (
          <>
            <p className="text-light-ink-muted text-sm leading-relaxed">
              {SIGN_UP_COPY.step2HintPrefix}{' '}
              <span className="text-light-ink font-medium">{email}</span>
              {SIGN_UP_COPY.step2HintSuffix}
            </p>
            <AuthUnderlineInput
              id="signup-otp"
              name="otp"
              label={SIGN_UP_COPY.otpLabel}
              required
              type="text"
              value={otp}
              placeholder={SIGN_UP_COPY.otpPlaceholder}
              maxLength={6}
              disabled={isSubmitting}
              leadingIcon={<ShieldCheck className="h-5 w-5" />}
              onChange={onOtpChange}
            />
            <p className="text-light-ink-muted text-sm leading-relaxed">
              {SIGN_UP_COPY.resendPrompt}{' '}
              <AppButton
                variant="link"
                disabled={isSubmitting || resendCooldownSeconds > 0}
                onClick={onResendOtp}
                className="text-sm"
              >
                {resendCooldownSeconds > 0
                  ? `${SIGN_UP_COPY.resendCooldownPrefix} ${resendCooldownSeconds}s`
                  : SIGN_UP_COPY.resendOtpLabel}
              </AppButton>
            </p>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <p className="text-light-ink-muted text-sm leading-relaxed">{SIGN_UP_COPY.step3Hint}</p>
            <AuthUnderlineInput
              id="signup-password"
              name="password"
              label={SIGN_UP_COPY.passwordLabel}
              required
              type="password"
              value={password}
              placeholder={SIGN_UP_COPY.passwordPlaceholder}
              autoComplete="new-password"
              disabled={isSubmitting}
              leadingIcon={<Lock className="h-5 w-5" />}
              onChange={onPasswordChange}
              showToggle
              isPasswordVisible={showPassword}
              toggleLabel={
                showPassword ? SIGN_UP_COPY.hidePasswordLabel : SIGN_UP_COPY.showPasswordLabel
              }
              onToggleVisibility={onTogglePassword}
            />
            <AuthUnderlineInput
              id="signup-confirm-password"
              name="confirmPassword"
              label={SIGN_UP_COPY.confirmPasswordLabel}
              required
              type="password"
              value={confirmPassword}
              placeholder={SIGN_UP_COPY.confirmPasswordPlaceholder}
              autoComplete="new-password"
              disabled={isSubmitting}
              leadingIcon={<Lock className="h-5 w-5" />}
              onChange={onConfirmPasswordChange}
            />
          </>
        ) : null}

        {errorMessage ? (
          <p role="alert" className="text-danger text-sm font-medium">
            {errorMessage}
          </p>
        ) : null}

        {step === 1 ? (
          <AppButton
            variant="primary"
            size="lg"
            fullWidth
            disabled={isSubmitting}
            onClick={onNextStep}
            rightIcon={!isSubmitting ? <ArrowRight className="h-4 w-4" /> : undefined}
          >
            <span>{isSubmitting ? SIGN_UP_COPY.checkingEmailLabel : SIGN_UP_COPY.nextLabel}</span>
          </AppButton>
        ) : null}

        {step === 2 ? (
          <AppButton
            variant="primary"
            size="lg"
            fullWidth
            disabled={isSubmitting}
            onClick={onVerifyOtp}
            rightIcon={!isSubmitting ? <ArrowRight className="h-4 w-4" /> : undefined}
          >
            <span>
              {isSubmitting ? SIGN_UP_COPY.verifyingOtpLabel : SIGN_UP_COPY.verifyOtpLabel}
            </span>
          </AppButton>
        ) : null}

        {step === 3 ? (
          <AppButton
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={isSubmitting}
            rightIcon={!isSubmitting ? <ArrowRight className="h-4 w-4" /> : undefined}
          >
            <span>{isSubmitting ? SIGN_UP_COPY.submittingLabel : SIGN_UP_COPY.submitLabel}</span>
          </AppButton>
        ) : null}
      </form>
    </div>
  );
}
