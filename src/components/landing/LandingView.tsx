import type { ReactElement } from 'react';

import { AppButton } from '@/components/common/AppButton';
import type { LandingCopy } from '@/constants/landing';

export type LandingViewProps = {
  readonly copy: LandingCopy;
  readonly onTryIt: () => void;
  readonly onSignIn: () => void;
};

export function LandingView({ copy, onTryIt, onSignIn }: LandingViewProps): ReactElement {
  return (
    <main className="bg-canvas text-ink font-body flex min-h-screen w-full flex-col items-center justify-between px-6 py-10 antialiased">
      <div aria-hidden="true" />
      <section className="flex flex-col items-center text-center">
        <h1 className="text-ink text-5xl font-semibold tracking-tight sm:text-6xl md:text-7xl">
          {copy.title}
        </h1>
        <p className="text-ink-muted mt-4 max-w-md text-sm leading-relaxed sm:text-base">
          {copy.subtitle}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <AppButton variant="primary" size="md" onClick={onTryIt}>
            {copy.tryItLabel}
          </AppButton>
          <AppButton
            variant="outline"
            size="md"
            onClick={onSignIn}
            className="border-brand bg-canvas text-brand hover:bg-surface"
          >
            {copy.signInLabel}
          </AppButton>
        </div>
      </section>
      <footer className="text-ink-subtle text-xs tracking-[0.2em] uppercase">
        {copy.footerNote}
      </footer>
    </main>
  );
}
