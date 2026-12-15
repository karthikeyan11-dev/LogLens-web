import { Bug, CheckCircle2, Cpu, FileSpreadsheet, Layers, MessageSquare } from 'lucide-react';
import type { ReactElement, SyntheticEvent } from 'react';

import { SubmitInquiryRequestCategoryEnum } from '@/api/sdk';
import { AppButton } from '@/components/common/AppButton';
import { LandingContactForm } from '@/components/landing/LandingContactForm';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { LandingWaveBackdrop } from '@/components/landing/LandingWaveBackdrop';
import type {
  ContactCategoryOption,
  ContactFormErrors,
  ContactFormField,
  ContactFormValues,
  LandingAdvantageItem,
  LandingCopy,
  LandingFeatureItem,
  LandingNavItem,
} from '@/constants/landing';

const FEATURE_ICONS: Record<LandingFeatureItem['id'], ReactElement> = {
  'async-ingestion': <Cpu className="text-brand-hover h-5 w-5" />,
  'error-grouping': <Layers className="text-brand-hover h-5 w-5" />,
  'audit-export': <FileSpreadsheet className="text-brand-hover h-5 w-5" />,
};

export type LandingViewProps = {
  readonly copy: LandingCopy;
  readonly navItems: readonly LandingNavItem[];
  readonly features: readonly LandingFeatureItem[];
  readonly advantages: readonly LandingAdvantageItem[];
  readonly contactCategories: readonly ContactCategoryOption[];
  readonly contactValues: ContactFormValues;
  readonly contactErrors: ContactFormErrors;
  readonly isContactSubmitting: boolean;
  readonly isContactSubmitted: boolean;
  readonly typedPrefix: string;
  readonly typedBrand: string;
  readonly isTypingComplete: boolean;
  readonly shimmerDurationSeconds: number;
  readonly isMobileMenuOpen: boolean;
  readonly onToggleMobileMenu: () => void;
  readonly onSelectSection: (sectionId: LandingNavItem['id']) => void;
  readonly onLearnMore: () => void;
  readonly onSignIn: () => void;
  readonly onGetStarted: () => void;
  readonly onContactCategoryChange: (category: SubmitInquiryRequestCategoryEnum) => void;
  readonly onContactFieldChange: (field: ContactFormField, value: string) => void;
  readonly onContactSubmit: (event: SyntheticEvent<HTMLFormElement>) => void;
  readonly onResetContactSubmitted: () => void;
};

export function LandingView({
  copy,
  navItems,
  features,
  advantages,
  contactCategories,
  contactValues,
  contactErrors,
  isContactSubmitting,
  isContactSubmitted,
  typedPrefix,
  typedBrand,
  isTypingComplete,
  shimmerDurationSeconds,
  isMobileMenuOpen,
  onToggleMobileMenu,
  onSelectSection,
  onLearnMore,
  onSignIn,
  onGetStarted,
  onContactCategoryChange,
  onContactFieldChange,
  onContactSubmit,
  onResetContactSubmitted,
}: LandingViewProps): ReactElement {
  return (
    <div className="bg-canvas text-ink font-body min-h-screen w-full antialiased">
      {/* Full-Viewport Hero */}
      <section
        id="home"
        className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden pb-10 sm:pb-14"
      >
        <LandingWaveBackdrop />

        <LandingNavbar
          copy={copy}
          navItems={navItems}
          isMobileMenuOpen={isMobileMenuOpen}
          onToggleMobileMenu={onToggleMobileMenu}
          onSelectSection={onSelectSection}
          onSignIn={onSignIn}
        />

        <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-5 py-14 text-center sm:px-8">
          <h1
            aria-label={`${copy.heroPrefix} ${copy.heroBrand}`}
            className="min-h-[1.2em] text-5xl font-bold tracking-tight sm:text-7xl md:text-8xl lg:text-[6.25rem] xl:text-[7rem]"
          >
            <span
              className={isTypingComplete ? 'animate-shimmer-white' : 'text-ink'}
              style={
                isTypingComplete ? { animationDuration: `${shimmerDurationSeconds}s` } : undefined
              }
            >
              {typedPrefix}
            </span>
            {typedBrand ? (
              <span
                className={isTypingComplete ? 'animate-shimmer-orange' : 'text-brand-hover'}
                style={
                  isTypingComplete ? { animationDuration: `${shimmerDurationSeconds}s` } : undefined
                }
              >
                {typedBrand}
              </span>
            ) : null}
            <span
              aria-hidden="true"
              className={`bg-brand-hover ml-1.5 inline-block h-[0.82em] w-[3px] align-middle sm:w-[4px] ${
                isTypingComplete ? 'animate-pulse' : ''
              }`}
            />
          </h1>

          <p className="text-ink-muted mt-6 max-w-lg text-sm leading-relaxed sm:mt-7 sm:max-w-xl sm:text-base">
            {copy.heroSubtitle}
          </p>
        </main>

        <div className="relative z-10 flex justify-center px-5">
          <AppButton
            variant="primary"
            size="lg"
            onClick={onLearnMore}
            className="rounded-full px-9 py-3 text-xs font-semibold tracking-[0.16em] uppercase shadow-[0_0_28px_rgba(234,88,12,0.42)] sm:text-sm"
          >
            {copy.learnMoreLabel}
          </AppButton>
        </div>
      </section>

      {/* About / Capabilities Section */}
      <section id="about" className="border-hairline border-t px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <p className="text-brand-muted text-xs font-semibold tracking-[0.2em] uppercase">
            {copy.aboutEyebrow}
          </p>
          <h2 className="text-ink mt-2 text-2xl font-semibold tracking-tight sm:text-4xl">
            {copy.aboutTitle}
          </h2>
          <p className="text-ink-muted mt-3 max-w-2xl text-sm leading-relaxed sm:text-base">
            {copy.aboutDescription}
          </p>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.id}
                className="group border-hairline bg-surface hover:border-brand/60 hover:bg-surface-elevated/80 rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(234,88,12,0.12)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="border-hairline bg-canvas group-hover:border-brand/40 flex h-10 w-10 items-center justify-center rounded-xl border transition-colors duration-300">
                    {FEATURE_ICONS[feature.id]}
                  </span>
                  <span className="border-hairline bg-canvas text-brand-muted rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide">
                    {feature.badge}
                  </span>
                </div>
                <h3 className="text-ink mt-4 text-base font-semibold">{feature.title}</h3>
                <p className="text-ink-muted mt-2 text-sm leading-relaxed">{feature.description}</p>
              </article>
            ))}
          </div>

          <div className="border-hairline bg-surface/60 mt-10 rounded-2xl border p-6 sm:p-8">
            <p className="text-ink-subtle text-xs font-semibold tracking-[0.18em] uppercase">
              {copy.advantagesHeading}
            </p>
            <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
              {advantages.map((advantage) => (
                <div
                  key={advantage.id}
                  className="group flex items-start gap-3 rounded-xl p-2 transition-colors duration-200 hover:bg-surface-elevated/60"
                >
                  <CheckCircle2 className="text-brand-hover mt-0.5 h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                  <div>
                    <h4 className="text-ink text-sm font-semibold">{advantage.title}</h4>
                    <p className="text-ink-muted mt-1 text-xs leading-relaxed sm:text-sm">
                      {advantage.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <AppButton
              variant="primary"
              size="md"
              onClick={onGetStarted}
              className="rounded-full px-7 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase"
            >
              {copy.getStartedLabel}
            </AppButton>
            <AppButton
              variant="surface"
              size="md"
              onClick={onSignIn}
              className="border-hairline text-ink hover:border-brand hover:text-brand rounded-full bg-transparent px-7 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase hover:bg-transparent"
            >
              {copy.signInLabel}
            </AppButton>
          </div>
        </div>
      </section>

      {/* Contact & Bug Reports Section */}
      <footer
        id="contact"
        className="border-hairline border-t px-5 py-16 sm:px-8 sm:py-20 lg:px-12"
      >
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="text-brand-muted text-xs font-semibold tracking-[0.2em] uppercase">
                {copy.contactEyebrow}
              </p>
              <h2 className="text-ink mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                {copy.contactTitle}
              </h2>
              <p className="text-ink-muted mt-3 text-sm leading-relaxed sm:text-base">
                {copy.contactDescription}
              </p>

              <div className="mt-6 space-y-3">
                {contactCategories.map((item) => {
                  const Icon =
                    item.value === SubmitInquiryRequestCategoryEnum.BugReport ? Bug : MessageSquare;

                  return (
                    <div
                      key={item.value}
                      className="border-hairline bg-surface/70 flex items-start gap-3 rounded-xl border p-4"
                    >
                      <Icon className="text-brand-hover mt-0.5 h-4 w-4 shrink-0" />
                      <div>
                        <p className="text-ink text-sm font-semibold">{item.label}</p>
                        <p className="text-ink-muted mt-0.5 text-xs leading-relaxed sm:text-sm">
                          {item.hint}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <LandingContactForm
                copy={copy}
                categories={contactCategories}
                values={contactValues}
                errors={contactErrors}
                isSubmitting={isContactSubmitting}
                isSubmitted={isContactSubmitted}
                onCategoryChange={onContactCategoryChange}
                onFieldChange={onContactFieldChange}
                onSubmit={onContactSubmit}
                onResetSubmitted={onResetContactSubmitted}
              />
            </div>
          </div>

          <div className="border-hairline mt-12 flex flex-col items-start justify-between gap-3 border-t pt-6 sm:flex-row sm:items-center">
            <p className="text-ink-subtle text-xs">{copy.footerCopyright}</p>
            <p className="text-ink-subtle text-xs">{copy.brandName}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
