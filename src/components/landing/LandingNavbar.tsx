import { Menu, X } from 'lucide-react';
import type { ReactElement } from 'react';

import { AppButton } from '@/components/common/AppButton';
import { BrandLogo } from '@/components/common/BrandLogo';
import type { LandingCopy, LandingNavItem } from '@/constants/landing';

export type LandingNavbarProps = {
  readonly copy: LandingCopy;
  readonly navItems: readonly LandingNavItem[];
  readonly isMobileMenuOpen: boolean;
  readonly onToggleMobileMenu: () => void;
  readonly onSelectSection: (sectionId: LandingNavItem['id']) => void;
  readonly onSignIn: () => void;
};

export function LandingNavbar({
  copy,
  navItems,
  isMobileMenuOpen,
  onToggleMobileMenu,
  onSelectSection,
  onSignIn,
}: LandingNavbarProps): ReactElement {
  return (
    <header className="relative z-20 mx-auto w-full max-w-7xl px-5 pt-6 sm:px-8 sm:pt-8 lg:px-12">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            onSelectSection('home');
          }}
          className="flex cursor-pointer items-center gap-2.5 text-left focus:outline-none"
        >
          <BrandLogo className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />
          <span className="text-ink text-sm font-semibold tracking-[0.22em] uppercase sm:text-base">
            {copy.brandName}
          </span>
        </button>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex lg:gap-12">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
              }}
              className="text-ink-muted hover:text-ink cursor-pointer text-xs font-medium tracking-[0.18em] uppercase transition-colors"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <AppButton
            variant="surface"
            size="sm"
            onClick={onSignIn}
            className="border-ink/40 text-ink hover:border-brand hover:text-brand rounded-full bg-transparent px-6 py-2 text-xs font-medium tracking-[0.16em] uppercase hover:bg-transparent"
          >
            {copy.signInLabel}
          </AppButton>

          <AppButton
            variant="icon"
            ariaLabel={isMobileMenuOpen ? copy.closeMenuAria : copy.openMenuAria}
            onClick={onToggleMobileMenu}
            className="text-ink-muted hover:text-ink p-1.5 md:hidden"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </AppButton>
        </div>
      </div>

      {isMobileMenuOpen ? (
        <nav
          aria-label="Mobile"
          className="border-hairline bg-surface/95 mt-4 flex flex-col gap-1 rounded-2xl border p-3 backdrop-blur md:hidden"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
              }}
              className="text-ink-muted hover:bg-surface-elevated hover:text-ink w-full cursor-pointer rounded-xl px-3 py-2.5 text-left text-xs font-medium tracking-[0.16em] uppercase transition-colors"
            >
              {item.label}
            </button>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
