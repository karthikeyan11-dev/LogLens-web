import { type ReactElement, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

import { extractApiErrorMessage } from '@/api/client';
import { AdminOverviewView } from '@/components/admin/AdminOverviewView';
import { APP_ROUTES } from '@/constants/routes';
import { useAdminMetricsQuery } from '@/hooks/useAdminQueries';

export function AdminOverviewContainer(): ReactElement {
  const navigate = useNavigate();
  const metricsQuery = useAdminMetricsQuery();

  const handleRetry = useCallback(() => {
    void metricsQuery.refetch();
  }, [metricsQuery]);

  const handleManageUsers = useCallback(() => {
    void navigate(APP_ROUTES.dashboardAdminUsers);
  }, [navigate]);

  return (
    <AdminOverviewView
      metrics={metricsQuery.data ?? null}
      isLoading={metricsQuery.isLoading}
      errorMessage={metricsQuery.isError ? extractApiErrorMessage(metricsQuery.error) : null}
      onRetry={handleRetry}
      onManageUsers={handleManageUsers}
    />
  );
}
