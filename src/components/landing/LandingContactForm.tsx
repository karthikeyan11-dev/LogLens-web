import { Bug, CheckCircle2, Loader2, MessageSquare, Send } from 'lucide-react';
import type { ReactElement, SyntheticEvent } from 'react';

import { SubmitInquiryRequestCategoryEnum } from '@/api/sdk';
import { AppButton } from '@/components/common/AppButton';
import type {
  ContactCategoryOption,
  ContactFormErrors,
  ContactFormField,
  ContactFormValues,
  LandingCopy,
} from '@/constants/landing';
import { LANDING_CONTACT_LIMITS } from '@/constants/landing';

export type LandingContactFormProps = {
  readonly copy: LandingCopy;
  readonly categories: readonly ContactCategoryOption[];
  readonly values: ContactFormValues;
  readonly errors: ContactFormErrors;
  readonly isSubmitting: boolean;
  readonly isSubmitted: boolean;
  readonly onCategoryChange: (category: SubmitInquiryRequestCategoryEnum) => void;
  readonly onFieldChange: (field: ContactFormField, value: string) => void;
  readonly onSubmit: (event: SyntheticEvent<HTMLFormElement>) => void;
  readonly onResetSubmitted: () => void;
};

const inputBaseClass =
  'border-hairline bg-canvas text-ink placeholder:text-ink-subtle focus:border-brand w-full rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus:outline-none';

export function LandingContactForm({
  copy,
  categories,
  values,
  errors,
  isSubmitting,
  isSubmitted,
  onCategoryChange,
  onFieldChange,
  onSubmit,
  onResetSubmitted,
}: LandingContactFormProps): ReactElement {
  if (isSubmitted) {
    return (
      <div className="border-hairline bg-surface flex flex-col items-center justify-center rounded-2xl border p-8 text-center sm:p-10">
        <span className="border-badge-success/30 bg-badge-success-surface flex h-12 w-12 items-center justify-center rounded-full border">
          <CheckCircle2 className="text-badge-success h-6 w-6" />
        </span>
        <h3 className="text-ink mt-4 text-lg font-semibold">{copy.contactSuccessTitle}</h3>
        <p className="text-ink-muted mt-2 max-w-md text-sm leading-relaxed">
          {copy.contactSuccessSubtitle}
        </p>
        <AppButton
          variant="surface"
          size="sm"
          onClick={onResetSubmitted}
          className="border-hairline text-ink hover:border-brand hover:text-brand mt-6 rounded-full bg-transparent px-6"
        >
          {copy.contactSendAnotherLabel}
        </AppButton>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="border-hairline bg-surface space-y-4 rounded-2xl border p-5 sm:p-7"
    >
      <div>
        <span className="text-ink-subtle block text-xs font-semibold tracking-wider uppercase">
          {copy.contactCategoryLabel}
        </span>
        <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {categories.map((option) => {
            const isSelected = values.category === option.value;
            const Icon =
              option.value === SubmitInquiryRequestCategoryEnum.BugReport ? Bug : MessageSquare;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onCategoryChange(option.value);
                }}
                aria-pressed={isSelected}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all sm:text-sm ${
                  isSelected
                    ? 'border-brand bg-brand/10 text-ink'
                    : 'border-hairline bg-canvas text-ink-muted hover:border-ink-subtle hover:text-ink'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${isSelected ? 'text-brand-hover' : 'text-ink-subtle'}`}
                />
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="text-ink-muted mb-1.5 block text-xs font-medium">
            {copy.contactNameLabel}
          </label>
          <input
            id="contact-name"
            type="text"
            value={values.name}
            maxLength={LANDING_CONTACT_LIMITS.nameMax}
            placeholder={copy.contactNamePlaceholder}
            onChange={(event) => {
              onFieldChange('name', event.target.value);
            }}
            className={inputBaseClass}
          />
          {errors.name ? (
            <p role="alert" className="text-badge-danger mt-1 text-xs">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="text-ink-muted mb-1.5 block text-xs font-medium"
          >
            {copy.contactEmailLabel}
          </label>
          <input
            id="contact-email"
            type="email"
            value={values.email}
            maxLength={LANDING_CONTACT_LIMITS.emailMax}
            placeholder={copy.contactEmailPlaceholder}
            onChange={(event) => {
              onFieldChange('email', event.target.value);
            }}
            className={inputBaseClass}
          />
          {errors.email ? (
            <p role="alert" className="text-badge-danger mt-1 text-xs">
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="text-ink-muted mb-1.5 block text-xs font-medium"
        >
          {copy.contactSubjectLabel}
        </label>
        <input
          id="contact-subject"
          type="text"
          value={values.subject}
          maxLength={LANDING_CONTACT_LIMITS.subjectMax}
          placeholder={copy.contactSubjectPlaceholder}
          onChange={(event) => {
            onFieldChange('subject', event.target.value);
          }}
          className={inputBaseClass}
        />
        {errors.subject ? (
          <p role="alert" className="text-badge-danger mt-1 text-xs">
            {errors.subject}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="text-ink-muted mb-1.5 block text-xs font-medium"
        >
          {copy.contactMessageLabel}
        </label>
        <textarea
          id="contact-message"
          rows={4}
          value={values.message}
          maxLength={LANDING_CONTACT_LIMITS.messageMax}
          placeholder={copy.contactMessagePlaceholder}
          onChange={(event) => {
            onFieldChange('message', event.target.value);
          }}
          className={`${inputBaseClass} resize-y`}
        />
        {errors.message ? (
          <p role="alert" className="text-badge-danger mt-1 text-xs">
            {errors.message}
          </p>
        ) : null}
      </div>

      <div className="pt-1">
        <AppButton
          type="submit"
          variant="primary"
          size="md"
          disabled={isSubmitting}
          leftIcon={
            isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )
          }
          className="w-full rounded-full sm:w-auto sm:px-8"
        >
          {isSubmitting ? copy.contactSubmittingLabel : copy.contactSubmitLabel}
        </AppButton>
      </div>
    </form>
  );
}
