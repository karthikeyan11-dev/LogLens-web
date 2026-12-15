import { ArrowRight, Mail, ShieldCheck } from 'lucide-react';
import type { ChangeEvent, ReactElement, SyntheticEvent } from 'react';

import { AuthUnderlineInput } from '@/components/auth/AuthUnderlineInput';
import { AppButton } from '@/components/common/AppButton';
import { BackButton } from '@/components/common/BackButton';
import { VERIFY_OTP_COPY } from '@/constants/auth';

export type VerifyOtpFormProps = {
  readonly email: string;
  readonly otp: string;
  readonly errorMessage: string | null;
  readonly successMessage: string | null;
  readonly isSubmitting: boolean;
  readonly onEmailChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly onOtpChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly onSubmit: (event: SyntheticEvent<HTMLFormElement>) => void;
  readonly onResendOtp: () => void;
  readonly onBackToSignIn: () => void;
};

export function VerifyOtpForm({
  email,
  otp,
  errorMessage,
  successMessage,
  isSubmitting,
  onEmailChange,
  onOtpChange,
  onSubmit,
  onResendOtp,
  onBackToSignIn,
}: VerifyOtpFormProps): ReactElement {
  return (
    <div>
      <h2 className="text-light-ink text-xl font-bold tracking-tight sm:text-2xl">
        {VERIFY_OTP_COPY.heading}
      </h2>
      <p className="text-light-ink-muted mt-2 mb-6 text-sm leading-relaxed sm:text-base">
        {VERIFY_OTP_COPY.subtitle}
      </p>

      <div className="mb-5">
        <BackButton
          variant="inline"
          label={VERIFY_OTP_COPY.backLabel}
          disabled={isSubmitting}
          onClick={onBackToSignIn}
        />
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <AuthUnderlineInput
          id="verify-email"
          name="email"
          label={VERIFY_OTP_COPY.emailLabel}
          type="email"
          value={email}
          placeholder={VERIFY_OTP_COPY.emailPlaceholder}
          autoComplete="email"
          disabled={isSubmitting}
          leadingIcon={<Mail className="h-5 w-5" />}
          onChange={onEmailChange}
        />

        <AuthUnderlineInput
          id="verify-otp-code"
          name="otp"
          label={VERIFY_OTP_COPY.otpLabel}
          type="text"
          value={otp}
          placeholder={VERIFY_OTP_COPY.otpPlaceholder}
          maxLength={6}
          disabled={isSubmitting}
          leadingIcon={<ShieldCheck className="h-5 w-5" />}
          onChange={onOtpChange}
        />

        <p className="text-light-ink-muted text-sm leading-relaxed">
          {VERIFY_OTP_COPY.resendPrompt}{' '}
          <AppButton
            variant="link"
            disabled={isSubmitting}
            onClick={onResendOtp}
            className="text-sm"
          >
            {VERIFY_OTP_COPY.resendLabel}
          </AppButton>
        </p>

        {errorMessage ? (
          <p role="alert" className="text-danger text-sm font-medium">
            {errorMessage}
          </p>
        ) : null}

        {successMessage ? (
          <p role="status" className="text-success text-sm font-medium">
            {successMessage}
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
          <span>
            {isSubmitting ? VERIFY_OTP_COPY.submittingLabel : VERIFY_OTP_COPY.submitLabel}
          </span>
        </AppButton>
      </form>
    </div>
  );
}
