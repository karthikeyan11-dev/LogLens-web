import { type ReactElement, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { DashboardPlaceholderView } from '@/components/dashboard/DashboardPlaceholderView';
import { DASHBOARD_PLACEHOLDER_COPY } from '@/constants/auth';
import { APP_ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';

export function DashboardPlaceholderContainer(): ReactElement {
  const navigate = useNavigate();
  const { user, clearSession } = useAuth();

  useEffect(() => {
    document.title = DASHBOARD_PLACEHOLDER_COPY.documentTitle;
  }, []);

  const handleSignOut = useCallback(() => {
    clearSession();
    void navigate(APP_ROUTES.login);
  }, [clearSession, navigate]);

  return <DashboardPlaceholderView user={user} onSignOut={handleSignOut} />;
}
