import {
  FileText,
  LayoutGrid,
  MessageSquareWarning,
  ScrollText,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import type { ReactElement } from 'react';
import { Link } from 'react-router-dom';

import { type UserProfile, UserProfileRoleEnum } from '@/api/sdk';
import { AppButton } from '@/components/common/AppButton';
import { BrandLogo } from '@/components/common/BrandLogo';
import { SidebarProfileCard } from '@/components/dashboard/SidebarProfileCard';
import { DASHBOARD_COPY } from '@/constants/dashboard';
import { APP_ROUTES } from '@/constants/routes';

export type DashboardSidebarProps = {
  readonly currentPath: string;
  readonly user: UserProfile | null;
  readonly filesCount?: number | undefined;
  readonly onNavigate?: () => void;
  readonly onSignOut: () => void;
  readonly showCloseButton?: boolean;
  readonly onClose?: () => void;
};

export function DashboardSidebar({
  currentPath,
  user,
  filesCount,
  onNavigate,
  onSignOut,
  showCloseButton = false,
  onClose,
}: DashboardSidebarProps): ReactElement {
  const isOverviewActive = currentPath === APP_ROUTES.dashboard;
  const isFilesActive = currentPath.startsWith(APP_ROUTES.dashboardFiles);
  const isEntriesActive = currentPath === APP_ROUTES.dashboardEntries;
  const isAdminOverviewActive = currentPath === APP_ROUTES.dashboardAdmin;
  const isAdminUsersActive = currentPath === APP_ROUTES.dashboardAdminUsers;
  const isAdminInquiriesActive = currentPath === APP_ROUTES.dashboardAdminInquiries;
  const isSuperAdmin = user?.role === UserProfileRoleEnum.SuperAdmin;

  const navLinkClass = (active: boolean): string =>
    active
      ? 'bg-surface-elevated border-hairline text-ink flex items-center justify-between rounded-lg border px-3 py-2 text-sm font-medium'
      : 'text-ink-muted hover:text-ink hover:bg-surface-elevated/60 flex items-center justify-between rounded-lg border border-transparent px-3 py-2 text-sm font-medium';

  const overviewNavLink = (
    <Link to={APP_ROUTES.dashboard} onClick={onNavigate} className={navLinkClass(isOverviewActive)}>
      <span className="flex items-center gap-2.5">
        <LayoutGrid className="h-4 w-4" />
        <span>{DASHBOARD_COPY.navItems.overview}</span>
      </span>
    </Link>
  );

  return (
    <aside className="bg-surface border-hairline flex h-full w-64 flex-col justify-between border-r px-3.5 py-4">
      <div className="space-y-5">
        <div className="flex items-center justify-between px-1">
          <Link
            to={APP_ROUTES.dashboard}
            onClick={onNavigate}
            className="flex items-center gap-2.5"
          >
            <BrandLogo className="h-8 w-8 shrink-0" />
            <span className="text-ink text-base font-bold tracking-tight">
              {DASHBOARD_COPY.brandName}
            </span>
          </Link>

          {showCloseButton && onClose ? (
            <AppButton
              variant="icon"
              ariaLabel={DASHBOARD_COPY.topBar.closeMenuAria}
              onClick={onClose}
              className="text-ink-muted hover:text-ink p-1 lg:hidden"
            >
              <X className="h-4 w-4" />
            </AppButton>
          ) : null}
        </div>

        <div className="border-hairline bg-surface-elevated rounded-xl border px-3 py-2.5">
          <p className="text-ink truncate text-xs font-semibold">{DASHBOARD_COPY.workspaceName}</p>
          <p className="text-ink-subtle mt-0.5 text-[10px] font-semibold tracking-wider uppercase">
            {DASHBOARD_COPY.workspaceEnvironment}
          </p>
        </div>

        <nav className="space-y-5">
          {isSuperAdmin ? (
            <div className="space-y-1.5">
              <p className="text-ink-subtle px-3 text-[11px] font-semibold tracking-wider uppercase">
                {DASHBOARD_COPY.navGroups.admin}
              </p>
              <Link
                to={APP_ROUTES.dashboardAdmin}
                onClick={onNavigate}
                className={navLinkClass(isAdminOverviewActive)}
              >
                <span className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4" />
                  <span>{DASHBOARD_COPY.navItems.adminOverview}</span>
                </span>
              </Link>
              <Link
                to={APP_ROUTES.dashboardAdminUsers}
                onClick={onNavigate}
                className={navLinkClass(isAdminUsersActive)}
              >
                <span className="flex items-center gap-2.5">
                  <Users className="h-4 w-4" />
                  <span>{DASHBOARD_COPY.navItems.adminUsers}</span>
                </span>
              </Link>
              <Link
                to={APP_ROUTES.dashboardAdminInquiries}
                onClick={onNavigate}
                className={navLinkClass(isAdminInquiriesActive)}
              >
                <span className="flex items-center gap-2.5">
                  <MessageSquareWarning className="h-4 w-4" />
                  <span>{DASHBOARD_COPY.navItems.adminInquiries}</span>
                </span>
              </Link>
            </div>
          ) : (
            <div className="space-y-1.5">
              <p className="text-ink-subtle px-3 text-[11px] font-semibold tracking-wider uppercase">
                {DASHBOARD_COPY.navGroups.overview}
              </p>
              {overviewNavLink}
            </div>
          )}

          <div className="space-y-1.5">
            <p className="text-ink-subtle px-3 text-[11px] font-semibold tracking-wider uppercase">
              {DASHBOARD_COPY.navGroups.logs}
            </p>
            {isSuperAdmin ? overviewNavLink : null}
            <Link
              to={APP_ROUTES.dashboardFiles}
              onClick={onNavigate}
              className={navLinkClass(isFilesActive)}
            >
              <span className="flex items-center gap-2.5">
                <FileText className="h-4 w-4" />
                <span>{DASHBOARD_COPY.navItems.files}</span>
              </span>
              {typeof filesCount === 'number' ? (
                <span className="text-ink-subtle text-xs tabular-nums">{filesCount}</span>
              ) : null}
            </Link>
            <Link
              to={APP_ROUTES.dashboardEntries}
              onClick={onNavigate}
              className={navLinkClass(isEntriesActive)}
            >
              <span className="flex items-center gap-2.5">
                <ScrollText className="h-4 w-4" />
                <span>{DASHBOARD_COPY.navItems.entries}</span>
              </span>
            </Link>
          </div>
        </nav>
      </div>

      <div className="pt-4">
        <SidebarProfileCard user={user} onSignOut={onSignOut} />
      </div>
    </aside>
  );
}
