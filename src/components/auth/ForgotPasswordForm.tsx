import { ArrowRight, Check, Lock, Mail, ShieldCheck } from 'lucide-react';
import type { ChangeEvent, ReactElement, SyntheticEvent } from 'react';

import { AuthUnderlineInput } from '@/components/auth/AuthUnderlineInput';
import { AppButton } from '@/components/common/AppButton';
import { BackButton } from '@/components/common/BackButton';
import { FORGOT_PASSWORD_COPY } from '@/constants/auth';

export type ForgotPasswordFormProps = {
  readonly step: 1 | 2 | 3 | 4;
  readonly email: string;
  readonly otp: string;
  readonly newPassword: string;
  readonly confirmPassword: string;
  readonly showPassword: boolean;
  readonly resendCooldownSeconds: number;
  readonly errorMessage: string | null;
  readonly infoMessage: string | null;
  readonly isSubmitting: boolean;
  readonly onEmailChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly onOtpChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly onNewPasswordChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly onConfirmPasswordChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly onTogglePassword: () => void;
  readonly onSubmit: (event: SyntheticEvent<HTMLFormElement>) => void;
  readonly onResendOtp: () => void;
  readonly onBack: () => void;
  readonly onBackToSignIn: () => void;
};

export function ForgotPasswordForm({
  step,
  email,
  otp,
  newPassword,
  confirmPassword,
  showPassword,
  resendCooldownSeconds,
  errorMessage,
  infoMessage,
  isSubmitting,
  onEmailChange,
  onOtpChange,
  onNewPasswordChange,
  onConfirmPasswordChange,
  onTogglePassword,
  onSubmit,
  onResendOtp,
  onBack,
  onBackToSignIn,
}: ForgotPasswordFormProps): ReactElement {
  const submitLabel =
    step === 1
      ? isSubmitting
        ? FORGOT_PASSWORD_COPY.sendingOtpLabel
        : FORGOT_PASSWORD_COPY.sendOtpLabel
      : step === 2
        ? isSubmitting
          ? FORGOT_PASSWORD_COPY.verifyingOtpLabel
          : FORGOT_PASSWORD_COPY.verifyOtpLabel
        : isSubmitting
          ? FORGOT_PASSWORD_COPY.resettingLabel
          : FORGOT_PASSWORD_COPY.resetSubmitLabel;

  return (
    <div>
      <h2 className="text-light-ink text-xl font-bold tracking-tight sm:text-2xl">
        {FORGOT_PASSWORD_COPY.heading}
      </h2>
      <p className="text-light-ink-muted mt-2 mb-6 text-sm leading-relaxed sm:text-base">
        {FORGOT_PASSWORD_COPY.subtitle}
      </p>

      <div className="mb-5">
        <BackButton
          variant="inline"
          label={FORGOT_PASSWORD_COPY.backLabel}
          disabled={isSubmitting}
          onClick={onBack}
        />
      </div>

      {step === 4 ? (
        <div className="py-4 text-center">
          <div className="bg-brand/15 text-brand mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
            <Check className="h-6 w-6 stroke-[2.5]" />
          </div>
          <p
            role="status"
            className="text-light-ink-muted mb-6 text-sm leading-relaxed sm:text-base"
          >
            {FORGOT_PASSWORD_COPY.doneMessage}
          </p>
          <AppButton variant="dark" size="lg" fullWidth onClick={onBackToSignIn}>
            {FORGOT_PASSWORD_COPY.backToSignInLabel}
          </AppButton>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-6">
          {step === 1 ? (
            <>
              <p className="text-light-ink-muted text-sm leading-relaxed">
                {FORGOT_PASSWORD_COPY.step1Hint}
              </p>
              <AuthUnderlineInput
                id="forgot-email"
                name="email"
                label={FORGOT_PASSWORD_COPY.emailLabel}
                type="email"
                value={email}
                placeholder={FORGOT_PASSWORD_COPY.emailPlaceholder}
                autoComplete="email"
                disabled={isSubmitting}
                leadingIcon={<Mail className="h-5 w-5" />}
                onChange={onEmailChange}
              />
            </>
          ) : null}

          {step === 2 ? (
            <>
              <p className="text-light-ink-muted text-sm leading-relaxed">
                {FORGOT_PASSWORD_COPY.step2HintPrefix}{' '}
                <span className="text-light-ink font-medium">{email}</span>
                {FORGOT_PASSWORD_COPY.step2HintSuffix}
              </p>
              <AuthUnderlineInput
                id="forgot-otp"
                name="otp"
                label={FORGOT_PASSWORD_COPY.otpLabel}
                type="text"
                value={otp}
                placeholder={FORGOT_PASSWORD_COPY.otpPlaceholder}
                maxLength={6}
                disabled={isSubmitting}
                leadingIcon={<ShieldCheck className="h-5 w-5" />}
                onChange={onOtpChange}
              />
              <p className="text-light-ink-muted text-sm leading-relaxed">
                {FORGOT_PASSWORD_COPY.resendPrompt}{' '}
                <AppButton
                  variant="link"
                  disabled={isSubmitting || resendCooldownSeconds > 0}
                  onClick={onResendOtp}
                  className="text-sm"
                >
                  {resendCooldownSeconds > 0
                    ? `${FORGOT_PASSWORD_COPY.resendCooldownPrefix} ${resendCooldownSeconds}s`
                    : FORGOT_PASSWORD_COPY.resendOtpLabel}
                </AppButton>
              </p>
            </>
          ) : null}

          {step === 3 ? (
            <>
              <p className="text-light-ink-muted text-sm leading-relaxed">
                {FORGOT_PASSWORD_COPY.step3Hint}
              </p>
              <AuthUnderlineInput
                id="forgot-new-password"
                name="newPassword"
                label={FORGOT_PASSWORD_COPY.newPasswordLabel}
                type="password"
                value={newPassword}
                placeholder={FORGOT_PASSWORD_COPY.newPasswordPlaceholder}
                autoComplete="new-password"
                disabled={isSubmitting}
                leadingIcon={<Lock className="h-5 w-5" />}
                onChange={onNewPasswordChange}
                showToggle
                isPasswordVisible={showPassword}
                toggleLabel={
                  showPassword
                    ? FORGOT_PASSWORD_COPY.hidePasswordLabel
                    : FORGOT_PASSWORD_COPY.showPasswordLabel
                }
                onToggleVisibility={onTogglePassword}
              />
              <AuthUnderlineInput
                id="forgot-confirm-password"
                name="confirmPassword"
                label={FORGOT_PASSWORD_COPY.confirmPasswordLabel}
                type="password"
                value={confirmPassword}
                placeholder={FORGOT_PASSWORD_COPY.confirmPasswordPlaceholder}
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

          {infoMessage ? (
            <p role="status" className="text-success text-sm font-medium">
              {infoMessage}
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
            <span>{submitLabel}</span>
          </AppButton>
        </form>
      )}
    </div>
  );
}
