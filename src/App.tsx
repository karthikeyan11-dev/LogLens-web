import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

import { APP_ROUTES } from '@/constants/routes';
import { ForgotPasswordContainer } from '@/containers/auth/ForgotPasswordContainer';
import { SignInContainer } from '@/containers/auth/SignInContainer';
import { SignUpContainer } from '@/containers/auth/SignUpContainer';
import { VerifyOtpContainer } from '@/containers/auth/VerifyOtpContainer';
import { DashboardPlaceholderContainer } from '@/containers/dashboard/DashboardPlaceholderContainer';
import { LandingContainer } from '@/containers/landing/LandingContainer';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { queryClient } from '@/lib/queryClient';

export function App(): ReactElement {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path={APP_ROUTES.home} element={<LandingContainer />} />
              <Route path={APP_ROUTES.login} element={<SignInContainer />} />
              <Route path={APP_ROUTES.register} element={<SignUpContainer />} />
              <Route path={APP_ROUTES.forgotPassword} element={<ForgotPasswordContainer />} />
              <Route path={APP_ROUTES.verifyOtp} element={<VerifyOtpContainer />} />
              <Route path={APP_ROUTES.dashboard} element={<DashboardPlaceholderContainer />} />
              <Route path="*" element={<LandingContainer />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
