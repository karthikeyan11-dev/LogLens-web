import { type ReactElement, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { LandingView } from '@/components/landing/LandingView';
import { LANDING_COPY } from '@/constants/landing';
import { APP_ROUTES } from '@/constants/routes';

export function LandingContainer(): ReactElement {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = LANDING_COPY.documentTitle;
  }, []);

  const handleTryIt = useCallback(() => {
    void navigate(APP_ROUTES.register);
  }, [navigate]);

  const handleSignIn = useCallback(() => {
    void navigate(APP_ROUTES.login);
  }, [navigate]);

  return <LandingView copy={LANDING_COPY} onTryIt={handleTryIt} onSignIn={handleSignIn} />;
}
