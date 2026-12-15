import { LogOut } from 'lucide-react';
import type { ReactElement } from 'react';

import type { UserProfile } from '@/api/sdk';
import { AppButton } from '@/components/common/AppButton';
import { DASHBOARD_COPY } from '@/constants/dashboard';

export type SidebarProfileCardProps = {
  readonly user: UserProfile | null;
  readonly onSignOut: () => void;
};

const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

export function SidebarProfileCard({ user, onSignOut }: SidebarProfileCardProps): ReactElement {
  const displayName = user?.name ?? DASHBOARD_COPY.profile.fallbackName;
  const displayMeta = user?.email ?? '';

  return (
    <div className="border-hairline bg-surface-elevated flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="bg-surface border-hairline text-ink flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold">
          {getInitials(displayName)}
        </div>
        <div className="min-w-0">
          <p className="text-ink truncate text-xs font-semibold">{displayName}</p>
          {displayMeta ? (
            <p className="text-ink-subtle truncate text-[11px]">{displayMeta}</p>
          ) : null}
        </div>
      </div>

      <AppButton
        variant="icon"
        ariaLabel={DASHBOARD_COPY.profile.signOutAria}
        onClick={onSignOut}
        className="text-ink-subtle hover:bg-badge-danger-surface/60 hover:text-badge-danger! shrink-0 rounded-md p-1.5 transition-colors"
      >
        <LogOut className="h-4 w-4" />
      </AppButton>
    </div>
  );
}
