import type { ReactElement } from 'react';

import { AppButton } from '@/components/common/AppButton';
import { DASHBOARD_PLACEHOLDER_COPY } from '@/constants/auth';
import type { UserProfile } from '@/types/auth';

export type DashboardPlaceholderViewProps = {
  readonly user: UserProfile | null;
  readonly onSignOut: () => void;
};

export function DashboardPlaceholderView({
  user,
  onSignOut,
}: DashboardPlaceholderViewProps): ReactElement {
  return (
    <main className="bg-canvas text-ink font-body flex min-h-screen w-full flex-col items-center justify-center px-6 py-10">
      <section className="bg-surface border-hairline w-full max-w-md rounded-lg border p-8 text-center">
        <h1 className="text-brand text-2xl font-bold">{DASHBOARD_PLACEHOLDER_COPY.heading}</h1>
        {user ? (
          <div className="text-ink-muted mt-4 space-y-1 text-sm">
            <p className="text-ink font-medium">{user.name}</p>
            <p>{user.email}</p>
            <p>
              {DASHBOARD_PLACEHOLDER_COPY.roleLabel}: {user.role}
            </p>
          </div>
        ) : null}
        <AppButton variant="primary" size="md" onClick={onSignOut} className="mt-6">
          {DASHBOARD_PLACEHOLDER_COPY.signOutLabel}
        </AppButton>
      </section>
    </main>
  );
}
