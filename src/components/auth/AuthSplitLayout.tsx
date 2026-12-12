import { Asterisk } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';

import { BackButton } from '@/components/common/BackButton';
import { AUTH_LAYOUT_COPY, AUTH_TABS_COPY } from '@/constants/auth';

export type AuthSplitLayoutProps = {
  readonly onTopBack?: () => void;
  readonly children: ReactNode;
};

export function AuthSplitLayout({ onTopBack, children }: AuthSplitLayoutProps): ReactElement {
  return (
    <div className="font-body flex min-h-screen w-full flex-col lg:flex-row">
      {/* Left Panel (60% on xl+, 58% on lg, full-width banner on mobile/tablet) */}
      <aside className="bg-canvas relative flex min-h-[210px] w-full shrink-0 flex-col justify-between overflow-hidden px-6 py-7 sm:min-h-[250px] sm:px-10 sm:py-9 lg:min-h-screen lg:w-[58%] lg:px-16 lg:py-12 xl:w-[60%] xl:px-20 xl:py-14">
        <div
          aria-hidden="true"
          className="border-hairline pointer-events-none absolute -top-20 -left-20 h-64 w-64 rounded-full border sm:-top-24 sm:-left-24 sm:h-96 sm:w-96 lg:-top-28 lg:-left-28 lg:h-[28rem] lg:w-[28rem]"
        />
        <div
          aria-hidden="true"
          className="border-hairline pointer-events-none absolute -top-10 -left-10 h-80 w-80 rounded-full border sm:-top-12 sm:-left-12 sm:h-[28rem] sm:w-[28rem] lg:-top-14 lg:-left-14 lg:h-[36rem] lg:w-[36rem]"
        />
        <div
          aria-hidden="true"
          className="border-hairline pointer-events-none absolute top-0 left-0 h-96 w-96 rounded-full border sm:h-[34rem] sm:w-[34rem] lg:h-[44rem] lg:w-[44rem]"
        />

        <div className="relative z-10 flex items-center">
          <Asterisk className="text-brand h-10 w-10 stroke-[2.2] sm:h-12 sm:w-12 lg:h-14 lg:w-14" />
        </div>

        <div className="relative z-10 my-6 max-w-xl sm:my-8 lg:my-0">
          <h1 className="text-brand text-3xl leading-[1.08] font-bold tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
            <span className="block">{AUTH_LAYOUT_COPY.heroGreeting}</span>
            <span className="mt-1 block">{AUTH_LAYOUT_COPY.heroTitle}</span>
          </h1>
          <p className="text-brand-muted mt-3 max-w-lg text-sm leading-relaxed sm:mt-5 sm:text-base lg:mt-6 lg:text-lg">
            {AUTH_LAYOUT_COPY.heroTagline}
          </p>
        </div>

        <p className="text-ink-subtle relative z-10 text-xs sm:text-sm">
          {AUTH_LAYOUT_COPY.copyright}
        </p>
      </aside>

      {/* Right Panel (40% on xl+, 42% on lg, full-height flex column with top-left back button & fixed footer) */}
      <main className="bg-light-canvas text-light-ink flex w-full flex-1 flex-col justify-between px-6 py-6 sm:px-10 sm:py-8 lg:min-h-screen lg:w-[42%] lg:overflow-y-auto lg:px-12 lg:py-8 xl:w-[40%] xl:px-14 xl:py-10">
        <div className="flex w-full shrink-0 flex-col">
          <div className="flex w-full items-center justify-start">
            {onTopBack ? (
              <BackButton
                variant="circle"
                ariaLabel={AUTH_LAYOUT_COPY.topBackAriaLabel}
                onClick={onTopBack}
              />
            ) : (
              <div aria-hidden="true" className="h-10" />
            )}
          </div>

          <div className="mt-10 w-full max-w-[540px] self-center sm:mt-14 lg:mt-20">
            <p className="text-light-ink text-3xl font-bold tracking-tight sm:text-4xl">
              {AUTH_LAYOUT_COPY.brandName}
            </p>
          </div>
        </div>

        <section className="flex w-full max-w-[540px] flex-1 flex-col justify-center self-center pt-4 pb-6 sm:pt-5 sm:pb-8">
          {children}
        </section>

        <footer className="text-light-ink-muted w-full max-w-[540px] shrink-0 self-center pt-2 text-center text-xs sm:text-sm">
          {AUTH_TABS_COPY.footerAgreement}{' '}
          <span className="text-light-ink font-medium underline underline-offset-4">
            {AUTH_TABS_COPY.termsLabel}
          </span>{' '}
          {AUTH_TABS_COPY.andLabel}{' '}
          <span className="text-light-ink font-medium underline underline-offset-4">
            {AUTH_TABS_COPY.privacyLabel}
          </span>
          .
        </footer>
      </main>
    </div>
  );
}
