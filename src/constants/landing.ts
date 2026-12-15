import { SubmitInquiryRequestCategoryEnum } from '@/api/sdk';

export type LandingNavItem = {
  readonly id: 'home' | 'about' | 'contact';
  readonly label: string;
};

export type LandingFeatureItem = {
  readonly id: 'async-ingestion' | 'error-grouping' | 'audit-export';
  readonly badge: string;
  readonly title: string;
  readonly description: string;
};

export type LandingAdvantageItem = {
  readonly id: string;
  readonly title: string;
  readonly description: string;
};

export type ContactFormValues = {
  readonly name: string;
  readonly email: string;
  readonly category: SubmitInquiryRequestCategoryEnum;
  readonly subject: string;
  readonly message: string;
};

export type ContactFormField = keyof Omit<ContactFormValues, 'category'>;

export type ContactFormErrors = Partial<Record<ContactFormField, string>>;

export type ContactCategoryOption = {
  readonly value: SubmitInquiryRequestCategoryEnum;
  readonly label: string;
  readonly hint: string;
};

export type LandingCopy = {
  readonly documentTitle: string;
  readonly brandName: string;
  readonly heroPrefix: string;
  readonly heroBrand: string;
  readonly heroSubtitle: string;
  readonly signInLabel: string;
  readonly learnMoreLabel: string;
  readonly getStartedLabel: string;
  readonly openMenuAria: string;
  readonly closeMenuAria: string;
  readonly aboutEyebrow: string;
  readonly aboutTitle: string;
  readonly aboutDescription: string;
  readonly advantagesHeading: string;
  readonly contactEyebrow: string;
  readonly contactTitle: string;
  readonly contactDescription: string;
  readonly contactEmail: string;
  readonly contactCategoryLabel: string;
  readonly contactNameLabel: string;
  readonly contactNamePlaceholder: string;
  readonly contactEmailLabel: string;
  readonly contactEmailPlaceholder: string;
  readonly contactSubjectLabel: string;
  readonly contactSubjectPlaceholder: string;
  readonly contactMessageLabel: string;
  readonly contactMessagePlaceholder: string;
  readonly contactSubmitLabel: string;
  readonly contactSubmittingLabel: string;
  readonly contactSuccessTitle: string;
  readonly contactSuccessSubtitle: string;
  readonly contactSendAnotherLabel: string;
  readonly footerCopyright: string;
};

export const LANDING_CONTACT_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  emailMax: 254,
  subjectMin: 3,
  subjectMax: 150,
  messageMin: 10,
  messageMax: 2000,
} as const;

export const LANDING_CONTACT_CATEGORIES: readonly ContactCategoryOption[] = [
  {
    value: SubmitInquiryRequestCategoryEnum.Discussion,
    label: 'Discussion',
    hint: 'Share product feedback, ask architecture questions, or suggest new workflows.',
  },
  {
    value: SubmitInquiryRequestCategoryEnum.BugReport,
    label: 'Bug Report',
    hint: 'Found a bug or parsing issue? Report it directly to our Super Admin.',
  },
];

export const LANDING_CONTACT_VALIDATION = {
  nameLength: 'Name must be between 2 and 100 characters.',
  emailInvalid: 'Please enter a valid email address.',
  subjectLength: 'Subject must be between 3 and 150 characters.',
  messageLength: 'Message must be at least 10 characters.',
} as const;

export const LANDING_TIMING = {
  typingIntervalMs: 90,
  shimmerActiveSeconds: 2.5,
  shimmerPauseSeconds: 3.5,
  shimmerTotalSeconds: 6,
} as const;

export const LANDING_SECTIONS = {
  home: 'home',
  about: 'about',
  contact: 'contact',
} as const;

export const LANDING_NAV_ITEMS: readonly LandingNavItem[] = [
  { id: LANDING_SECTIONS.home, label: 'Home' },
  { id: LANDING_SECTIONS.about, label: 'About Us' },
  { id: LANDING_SECTIONS.contact, label: 'Contact Us' },
];

export const LANDING_FEATURES: readonly LandingFeatureItem[] = [
  {
    id: 'async-ingestion',
    badge: 'Queue-Backed',
    title: 'Asynchronous Worker Parsing',
    description:
      'Upload multi-format application logs and process millions of entries reliably through Redis-backed BullMQ queues.',
  },
  {
    id: 'error-grouping',
    badge: 'Deduplicated',
    title: 'Fingerprinted Error Grouping',
    description:
      'Automatically normalize recurring FATAL, ERROR, and WARN traces into deduplicated incident groups with timeline spikes.',
  },
  {
    id: 'audit-export',
    badge: 'Export-Ready',
    title: 'High-Speed Investigation & CSV Export',
    description:
      'Filter across severity, logger, date range, and normalized patterns, then export sanitized investigation reports in one click.',
  },
];

export const LANDING_ADVANTAGES: readonly LandingAdvantageItem[] = [
  {
    id: 'zero-noise-triage',
    title: 'Faster Root-Cause Triage',
    description:
      'Spot hourly UTC spikes, malformed-line ratios, and severity distributions immediately without grepping raw log dumps.',
  },
  {
    id: 'tenant-security',
    title: 'Tenant Isolation & RBAC',
    description:
      'Every workspace is strictly owner-scoped with rotating refresh-token sessions and dedicated Super Admin platform controls.',
  },
  {
    id: 'responsive-scale',
    title: 'Built for Large Log Volumes',
    description:
      'Cursor-paginated entry tables, debounced backend search, and infinite-scroll logger filters keep queries fast at scale.',
  },
];

export const LANDING_COPY: LandingCopy = {
  documentTitle: 'LogLens',
  brandName: 'LogLens',
  heroPrefix: 'Welcome',
  heroBrand: 'LogLens',
  heroSubtitle:
    'Structured engineering diagnostics, asynchronous log parsing, and real-time incident grouping built for clarity and precision.',
  signInLabel: 'Sign In',
  learnMoreLabel: 'Learn More',
  getStartedLabel: 'Create Account',
  openMenuAria: 'Open navigation menu',
  closeMenuAria: 'Close navigation menu',
  aboutEyebrow: 'About LogLens',
  aboutTitle: 'Built for production log clarity',
  aboutDescription:
    'LogLens transforms raw, noisy service logs into structured timelines, deduplicated error groups, and searchable diagnostics.',
  advantagesHeading: 'Why engineering teams choose LogLens',
  contactEyebrow: 'Contact & Bug Reports',
  contactTitle: 'Start a discussion or report a bug',
  contactDescription:
    'Every submission is stored directly in our engineering queue and reviewed by the LogLens team—no bounced emails.',
  contactEmail: 'support@loglens.dev',
  contactCategoryLabel: 'Topic',
  contactNameLabel: 'Your Name',
  contactNamePlaceholder: 'Karthi keyan',
  contactEmailLabel: 'Email Address',
  contactEmailPlaceholder: 'you@company.com',
  contactSubjectLabel: 'Subject',
  contactSubjectPlaceholder: 'e.g. Parser bug on multiline stack trace',
  contactMessageLabel: 'Message',
  contactMessagePlaceholder:
    'Describe your question, feedback, or the exact steps to reproduce the bug...',
  contactSubmitLabel: 'Send Message',
  contactSubmittingLabel: 'Sending...',
  contactSuccessTitle: 'Submission saved to our triage queue',
  contactSuccessSubtitle:
    'Thanks for reaching out. Our Super Admin team can inspect and track your message immediately.',
  contactSendAnotherLabel: 'Send another message',
  footerCopyright: '© 2026 LogLens. All rights reserved.',
};
