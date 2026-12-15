import type { ReactElement, ReactNode } from 'react';

import type { UserProfile } from '@/api/sdk';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardTopBar } from '@/components/dashboard/DashboardTopBar';
import { DASHBOARD_COPY } from '@/constants/dashboard';

export type DashboardLayoutViewProps = {
  readonly currentPath: string;
  readonly user: UserProfile | null;
  readonly filesCount?: number | undefined;
  readonly breadcrumb: string;
  readonly title: string;
  readonly subtitle: string;
  readonly mobileMenuOpen: boolean;
  readonly isSignOutDialogOpen: boolean;
  readonly showUploadButton?: boolean;
  readonly onOpenUpload: () => void;
  readonly onOpenMobileMenu: () => void;
  readonly onCloseMobileMenu: () => void;
  readonly onRequestSignOut: () => void;
  readonly onConfirmSignOut: () => void;
  readonly onCancelSignOut: () => void;
  readonly uploadModalSlot?: ReactNode;
  readonly children: ReactNode;
};

export function DashboardLayoutView({
  currentPath,
  user,
  filesCount,
  breadcrumb,
  title,
  subtitle,
  mobileMenuOpen,
  isSignOutDialogOpen,
  showUploadButton = true,
  onOpenUpload,
  onOpenMobileMenu,
  onCloseMobileMenu,
  onRequestSignOut,
  onConfirmSignOut,
  onCancelSignOut,
  uploadModalSlot,
  children,
}: DashboardLayoutViewProps): ReactElement {
  return (
    <div className="bg-canvas text-ink font-body flex min-h-screen w-full">
      <div className="hidden lg:block lg:shrink-0">
        <div className="sticky top-0 h-screen">
          <DashboardSidebar
            currentPath={currentPath}
            user={user}
            filesCount={filesCount}
            onSignOut={onRequestSignOut}
          />
        </div>
      </div>

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="bg-canvas/80 fixed inset-0" onClick={onCloseMobileMenu} />
          <div className="relative z-50 h-full">
            <DashboardSidebar
              currentPath={currentPath}
              user={user}
              filesCount={filesCount}
              onNavigate={onCloseMobileMenu}
              onSignOut={onRequestSignOut}
              showCloseButton
              onClose={onCloseMobileMenu}
            />
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopBar
          breadcrumb={breadcrumb}
          title={title}
          subtitle={subtitle}
          showUploadButton={showUploadButton}
          onOpenUpload={onOpenUpload}
          onOpenMenu={onOpenMobileMenu}
        />

        <main className="flex flex-1 flex-col px-5 py-6 sm:px-7">{children}</main>
      </div>

      {uploadModalSlot}

      {isSignOutDialogOpen ? (
        <ConfirmDialog
          title={DASHBOARD_COPY.profile.signOutDialog.title}
          message={DASHBOARD_COPY.profile.signOutDialog.message}
          confirmLabel={DASHBOARD_COPY.profile.signOutDialog.confirmLabel}
          cancelLabel={DASHBOARD_COPY.profile.signOutDialog.cancelLabel}
          isSubmitting={false}
          onConfirm={onConfirmSignOut}
          onCancel={onCancelSignOut}
        />
      ) : null}
    </div>
  );
}
