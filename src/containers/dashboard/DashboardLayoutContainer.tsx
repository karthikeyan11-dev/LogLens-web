import { type ReactElement, useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

import { DashboardLayoutView } from '@/components/dashboard/DashboardLayoutView';
import { DASHBOARD_COPY } from '@/constants/dashboard';
import { APP_ROUTES } from '@/constants/routes';
import { STORAGE_KEYS } from '@/constants/storageKeys';
import { TOAST_MESSAGES } from '@/constants/toast';
import { LogUploadModalContainer } from '@/containers/logUpload/LogUploadModalContainer';
import { useAuth } from '@/hooks/useAuth';
import { useLogoutMutation } from '@/hooks/useAuthMutations';
import { useLogFilesQuery } from '@/hooks/useLogQueries';
import { useToast } from '@/hooks/useToast';

export type DashboardOutletContext = {
  readonly openUploadModal: () => void;
};

type HeaderMeta = {
  readonly breadcrumb: string;
  readonly title: string;
  readonly subtitle: string;
};

export function DashboardLayoutContainer(): ReactElement {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, clearSession } = useAuth();
  const { showSuccess } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [isSignOutDialogOpen, setIsSignOutDialogOpen] = useState(false);

  const logoutMutation = useLogoutMutation();
  const filesQuery = useLogFilesQuery({ limit: 50 });

  const headerMeta: HeaderMeta = useMemo(() => {
    if (location.pathname === APP_ROUTES.dashboard) {
      const greetingTitle = user?.name
        ? `${DASHBOARD_COPY.titles.overviewPrefix} ${user.name}`
        : DASHBOARD_COPY.titles.overviewFallback;
      return {
        breadcrumb: DASHBOARD_COPY.breadcrumbs.overview,
        title: greetingTitle,
        subtitle: DASHBOARD_COPY.titles.overviewSubtitle,
      };
    }

    if (location.pathname === APP_ROUTES.dashboardFiles) {
      return {
        breadcrumb: DASHBOARD_COPY.breadcrumbs.files,
        title: DASHBOARD_COPY.titles.files,
        subtitle: DASHBOARD_COPY.titles.filesSubtitle,
      };
    }

    if (location.pathname === APP_ROUTES.dashboardEntries) {
      return {
        breadcrumb: DASHBOARD_COPY.breadcrumbs.entries,
        title: DASHBOARD_COPY.titles.entries,
        subtitle: DASHBOARD_COPY.titles.entriesSubtitle,
      };
    }

    if (location.pathname === APP_ROUTES.dashboardAdmin) {
      return {
        breadcrumb: DASHBOARD_COPY.breadcrumbs.adminOverview,
        title: DASHBOARD_COPY.titles.adminOverview,
        subtitle: DASHBOARD_COPY.titles.adminOverviewSubtitle,
      };
    }

    if (location.pathname === APP_ROUTES.dashboardAdminUsers) {
      return {
        breadcrumb: DASHBOARD_COPY.breadcrumbs.adminUsers,
        title: DASHBOARD_COPY.titles.adminUsers,
        subtitle: DASHBOARD_COPY.titles.adminUsersSubtitle,
      };
    }

    if (location.pathname === APP_ROUTES.dashboardAdminInquiries) {
      return {
        breadcrumb: DASHBOARD_COPY.breadcrumbs.adminInquiries,
        title: DASHBOARD_COPY.titles.adminInquiries,
        subtitle: DASHBOARD_COPY.titles.adminInquiriesSubtitle,
      };
    }

    return {
      breadcrumb: DASHBOARD_COPY.breadcrumbs.fileDetail,
      title: DASHBOARD_COPY.titles.fileDetail,
      subtitle: DASHBOARD_COPY.titles.fileDetailSubtitle,
    };
  }, [location.pathname, user?.name]);

  useEffect(() => {
    document.title = `${headerMeta.title} — ${DASHBOARD_COPY.brandName}`;
  }, [headerMeta.title]);

  const handleRequestSignOut = useCallback(() => {
    setIsSignOutDialogOpen(true);
  }, []);

  const handleCancelSignOut = useCallback(() => {
    setIsSignOutDialogOpen(false);
  }, []);

  const handleConfirmSignOut = useCallback(() => {
    const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    setIsSignOutDialogOpen(false);
    if (refreshToken) {
      logoutMutation.mutate({ refreshToken });
    }
    clearSession();
    showSuccess(TOAST_MESSAGES.signedOutSuccess);
    void navigate(APP_ROUTES.login);
  }, [clearSession, logoutMutation, navigate, showSuccess]);

  const handleOpenUpload = useCallback(() => {
    setUploadOpen(true);
  }, []);

  const outletContext = useMemo<DashboardOutletContext>(
    () => ({ openUploadModal: handleOpenUpload }),
    [handleOpenUpload],
  );

  const showUploadButton = !location.pathname.startsWith(APP_ROUTES.dashboardAdmin);

  return (
    <DashboardLayoutView
      currentPath={location.pathname}
      user={user}
      filesCount={filesQuery.data?.items.length}
      breadcrumb={headerMeta.breadcrumb}
      title={headerMeta.title}
      subtitle={headerMeta.subtitle}
      mobileMenuOpen={mobileMenuOpen}
      isSignOutDialogOpen={isSignOutDialogOpen}
      showUploadButton={showUploadButton}
      onOpenUpload={handleOpenUpload}
      onOpenMobileMenu={() => {
        setMobileMenuOpen(true);
      }}
      onCloseMobileMenu={() => {
        setMobileMenuOpen(false);
      }}
      onRequestSignOut={handleRequestSignOut}
      onConfirmSignOut={handleConfirmSignOut}
      onCancelSignOut={handleCancelSignOut}
      uploadModalSlot={
        uploadOpen ? (
          <LogUploadModalContainer
            onClose={() => {
              setUploadOpen(false);
            }}
          />
        ) : null
      }
    >
      <Outlet context={outletContext} />
    </DashboardLayoutView>
  );
}
