import { type ReactElement, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { DashboardPlaceholderView } from '@/components/dashboard/DashboardPlaceholderView';
import { DASHBOARD_PLACEHOLDER_COPY } from '@/constants/auth';
import { APP_ROUTES } from '@/constants/routes';
import { TOAST_MESSAGES } from '@/constants/toast';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/useToast';

export function DashboardPlaceholderContainer(): ReactElement {
  const navigate = useNavigate();
  const { user, clearSession } = useAuth();
  const { showSuccess } = useToast();

  useEffect(() => {
    document.title = DASHBOARD_PLACEHOLDER_COPY.documentTitle;
  }, []);

  const handleSignOut = useCallback(() => {
    clearSession();
    showSuccess(TOAST_MESSAGES.signedOutSuccess);
    void navigate(APP_ROUTES.login);
  }, [clearSession, navigate, showSuccess]);

  return <DashboardPlaceholderView user={user} onSignOut={handleSignOut} />;
}
