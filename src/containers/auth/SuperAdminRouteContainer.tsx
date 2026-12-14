import type { ReactElement } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

import { UserProfileRoleEnum } from '@/api/sdk';
import { LoadingIndicator } from '@/components/common/LoadingIndicator';
import { APP_ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';

export function SuperAdminRouteContainer(): ReactElement {
  const { user, isAuthenticated, isUserLoading } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to={APP_ROUTES.login} replace />;
  }

  if (isUserLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingIndicator variant="card" />
      </div>
    );
  }

  if (user?.role !== UserProfileRoleEnum.SuperAdmin) {
    return <Navigate to={APP_ROUTES.dashboard} replace />;
  }

  return <Outlet />;
}
