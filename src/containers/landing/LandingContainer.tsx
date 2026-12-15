import { type ReactElement, useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { LandingView } from '@/components/landing/LandingView';
import {
  LANDING_ADVANTAGES,
  LANDING_COPY,
  LANDING_FEATURES,
  LANDING_NAV_ITEMS,
  LANDING_SECTIONS,
  LANDING_TIMING,
  type LandingNavItem,
} from '@/constants/landing';
import { APP_ROUTES } from '@/constants/routes';

const FULL_HERO_TEXT = `${LANDING_COPY.heroPrefix} ${LANDING_COPY.heroBrand}`;
const PREFIX_END_INDEX = LANDING_COPY.heroPrefix.length;

export function LandingContainer(): ReactElement {
  const navigate = useNavigate();
  const [typedLength, setTypedLength] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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

  const typedText = FULL_HERO_TEXT.slice(0, typedLength);
  const typedPrefix = typedText.slice(0, PREFIX_END_INDEX);
  const typedBrand = typedText.slice(PREFIX_END_INDEX);

  return (
    <LandingView
      copy={LANDING_COPY}
      navItems={LANDING_NAV_ITEMS}
      features={LANDING_FEATURES}
      advantages={LANDING_ADVANTAGES}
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
    />
  );
}
