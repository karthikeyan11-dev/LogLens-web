import { type ReactElement, type SyntheticEvent, useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { SubmitInquiryRequestCategoryEnum } from '@/api/sdk';
import { LandingView } from '@/components/landing/LandingView';
import {
  type ContactFormErrors,
  type ContactFormField,
  type ContactFormValues,
  LANDING_ADVANTAGES,
  LANDING_CONTACT_CATEGORIES,
  LANDING_CONTACT_LIMITS,
  LANDING_CONTACT_VALIDATION,
  LANDING_COPY,
  LANDING_FEATURES,
  LANDING_NAV_ITEMS,
  LANDING_SECTIONS,
  LANDING_TIMING,
  type LandingNavItem,
} from '@/constants/landing';
import { APP_ROUTES } from '@/constants/routes';
import { useSubmitContactInquiryMutation } from '@/hooks/useContactMutations';

const FULL_HERO_TEXT = `${LANDING_COPY.heroPrefix} ${LANDING_COPY.heroBrand}`;
const PREFIX_END_INDEX = LANDING_COPY.heroPrefix.length;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL_CONTACT_VALUES: ContactFormValues = {
  name: '',
  email: '',
  category: SubmitInquiryRequestCategoryEnum.Discussion,
  subject: '',
  message: '',
};

const validateContactValues = (values: ContactFormValues): ContactFormErrors => {
  const errors: ContactFormErrors = {};
  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim();
  const trimmedSubject = values.subject.trim();
  const trimmedMessage = values.message.trim();

  if (
    trimmedName.length < LANDING_CONTACT_LIMITS.nameMin ||
    trimmedName.length > LANDING_CONTACT_LIMITS.nameMax
  ) {
    errors.name = LANDING_CONTACT_VALIDATION.nameLength;
  }

  if (!EMAIL_PATTERN.test(trimmedEmail) || trimmedEmail.length > LANDING_CONTACT_LIMITS.emailMax) {
    errors.email = LANDING_CONTACT_VALIDATION.emailInvalid;
  }

  if (
    trimmedSubject.length < LANDING_CONTACT_LIMITS.subjectMin ||
    trimmedSubject.length > LANDING_CONTACT_LIMITS.subjectMax
  ) {
    errors.subject = LANDING_CONTACT_VALIDATION.subjectLength;
  }

  if (trimmedMessage.length < LANDING_CONTACT_LIMITS.messageMin) {
    errors.message = LANDING_CONTACT_VALIDATION.messageLength;
  }

  return errors;
};

export function LandingContainer(): ReactElement {
  const navigate = useNavigate();
  const submitInquiryMutation = useSubmitContactInquiryMutation();
  const [typedLength, setTypedLength] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [contactValues, setContactValues] = useState<ContactFormValues>(INITIAL_CONTACT_VALUES);
  const [contactErrors, setContactErrors] = useState<ContactFormErrors>({});
  const [isContactSubmitted, setIsContactSubmitted] = useState(false);

  useEffect(() => {
    document.title = LANDING_COPY.documentTitle;
  }, []);

  useEffect(() => {
    if (typedLength >= FULL_HERO_TEXT.length) {
      return;
    }

    const timer = window.setTimeout(() => {
      setTypedLength((previous) => Math.min(previous + 1, FULL_HERO_TEXT.length));
    }, LANDING_TIMING.typingIntervalMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [typedLength]);

  const handleSignIn = useCallback(() => {
    void navigate(APP_ROUTES.login);
  }, [navigate]);

  const handleGetStarted = useCallback(() => {
    void navigate(APP_ROUTES.register);
  }, [navigate]);

  const handleToggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen((previous) => !previous);
  }, []);

  const handleSelectSection = useCallback((sectionId: LandingNavItem['id']) => {
    setIsMobileMenuOpen(false);
    const target = document.getElementById(sectionId);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleLearnMore = useCallback(() => {
    handleSelectSection(LANDING_SECTIONS.about);
  }, [handleSelectSection]);

  const handleContactCategoryChange = useCallback((category: SubmitInquiryRequestCategoryEnum) => {
    setContactValues((previous) => ({ ...previous, category }));
  }, []);

  const handleContactFieldChange = useCallback((field: ContactFormField, value: string) => {
    setContactValues((previous) => ({ ...previous, [field]: value }));
    setContactErrors((previous) => {
      if (!previous[field]) {
        return previous;
      }
      return { ...previous, [field]: undefined };
    });
  }, []);

  const handleContactSubmit = useCallback(
    (event: SyntheticEvent<HTMLFormElement>) => {
      event.preventDefault();
      const validationErrors = validateContactValues(contactValues);
      if (Object.keys(validationErrors).length > 0) {
        setContactErrors(validationErrors);
        return;
      }

      submitInquiryMutation.mutate(
        {
          name: contactValues.name.trim(),
          email: contactValues.email.trim(),
          category: contactValues.category,
          subject: contactValues.subject.trim(),
          message: contactValues.message.trim(),
        },
        {
          onSuccess: () => {
            setContactErrors({});
            setContactValues(INITIAL_CONTACT_VALUES);
            setIsContactSubmitted(true);
          },
        },
      );
    },
    [contactValues, submitInquiryMutation],
  );

  const handleResetContactSubmitted = useCallback(() => {
    setIsContactSubmitted(false);
  }, []);

  const typedText = FULL_HERO_TEXT.slice(0, typedLength);
  const typedPrefix = typedText.slice(0, PREFIX_END_INDEX);
  const typedBrand = typedText.slice(PREFIX_END_INDEX);

  return (
    <LandingView
      copy={LANDING_COPY}
      navItems={LANDING_NAV_ITEMS}
      features={LANDING_FEATURES}
      advantages={LANDING_ADVANTAGES}
      contactCategories={LANDING_CONTACT_CATEGORIES}
      contactValues={contactValues}
      contactErrors={contactErrors}
      isContactSubmitting={submitInquiryMutation.isPending}
      isContactSubmitted={isContactSubmitted}
      typedPrefix={typedPrefix}
      typedBrand={typedBrand}
      isTypingComplete={typedLength >= FULL_HERO_TEXT.length}
      shimmerDurationSeconds={LANDING_TIMING.shimmerTotalSeconds}
      isMobileMenuOpen={isMobileMenuOpen}
      onToggleMobileMenu={handleToggleMobileMenu}
      onSelectSection={handleSelectSection}
      onLearnMore={handleLearnMore}
      onSignIn={handleSignIn}
      onGetStarted={handleGetStarted}
      onContactCategoryChange={handleContactCategoryChange}
      onContactFieldChange={handleContactFieldChange}
      onContactSubmit={handleContactSubmit}
      onResetContactSubmitted={handleResetContactSubmitted}
    />
  );
}
