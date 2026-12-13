export type LandingCopy = {
  readonly documentTitle: string;
  readonly title: string;
  readonly subtitle: string;
  readonly tryItLabel: string;
  readonly signInLabel: string;
  readonly footerNote: string;
};

export const LANDING_COPY: LandingCopy = {
  documentTitle: 'LogLens',
  title: 'LogLens',
  subtitle: 'Structured engineering diagnostics, built for clarity and precision.',
  tryItLabel: 'Try It',
  signInLabel: 'Sign In',
  footerNote: 'Engineering Platform',
};
