import type { ReactElement } from 'react';

import { AUTH_TABS_COPY } from '@/constants/auth';

export type AuthModeTabsProps = {
  readonly activeTab: 'signin' | 'signup';
  readonly onSelectSignIn: () => void;
  readonly onSelectSignUp: () => void;
};

export function AuthModeTabs({
  activeTab,
  onSelectSignIn,
  onSelectSignUp,
}: AuthModeTabsProps): ReactElement {
  return (
    <div role="tablist" className="border-light-hairline mb-7 grid grid-cols-2 border-b">
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'signin'}
        onClick={onSelectSignIn}
        className={`cursor-pointer pb-3.5 text-center text-base transition-colors ${
          activeTab === 'signin'
            ? 'border-light-ink text-light-ink border-b-2 font-semibold'
            : 'text-light-ink-muted hover:text-light-ink font-medium'
        }`}
      >
        {AUTH_TABS_COPY.signInTab}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'signup'}
        onClick={onSelectSignUp}
        className={`cursor-pointer pb-3.5 text-center text-base transition-colors ${
          activeTab === 'signup'
            ? 'border-light-ink text-light-ink border-b-2 font-semibold'
            : 'text-light-ink-muted hover:text-light-ink font-medium'
        }`}
      >
        {AUTH_TABS_COPY.signUpTab}
      </button>
    </div>
  );
}
