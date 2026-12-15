import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

import { APP_ROUTES } from '@/constants/routes';
import { AdminInquiriesContainer } from '@/containers/admin/AdminInquiriesContainer';
import { AdminOverviewContainer } from '@/containers/admin/AdminOverviewContainer';
import { AdminUsersContainer } from '@/containers/admin/AdminUsersContainer';
import { ForgotPasswordContainer } from '@/containers/auth/ForgotPasswordContainer';
import { ProtectedRouteContainer } from '@/containers/auth/ProtectedRouteContainer';
import { SignInContainer } from '@/containers/auth/SignInContainer';
import { SignUpContainer } from '@/containers/auth/SignUpContainer';
import { SuperAdminRouteContainer } from '@/containers/auth/SuperAdminRouteContainer';
import { VerifyOtpContainer } from '@/containers/auth/VerifyOtpContainer';
import { DashboardLayoutContainer } from '@/containers/dashboard/DashboardLayoutContainer';
import { OverviewContainer } from '@/containers/dashboard/OverviewContainer';
import { LandingContainer } from '@/containers/landing/LandingContainer';
import { LogEntriesContainer } from '@/containers/logEntries/LogEntriesContainer';
import { LogFilesContainer } from '@/containers/logFiles/LogFilesContainer';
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

              <Route element={<ProtectedRouteContainer />}>
                <Route element={<DashboardLayoutContainer />}>
                  <Route path={APP_ROUTES.dashboard} element={<OverviewContainer />} />
                  <Route path={APP_ROUTES.dashboardFiles} element={<LogFilesContainer />} />
                  <Route path={APP_ROUTES.dashboardEntries} element={<LogEntriesContainer />} />
                  <Route path={APP_ROUTES.dashboardFileDetail} element={<LogEntriesContainer />} />
                  <Route element={<SuperAdminRouteContainer />}>
                    <Route path={APP_ROUTES.dashboardAdmin} element={<AdminOverviewContainer />} />
                    <Route
                      path={APP_ROUTES.dashboardAdminUsers}
                      element={<AdminUsersContainer />}
                    />
                    <Route
                      path={APP_ROUTES.dashboardAdminInquiries}
                      element={<AdminInquiriesContainer />}
                    />
                  </Route>
                </Route>
              </Route>

              <Route path="*" element={<LandingContainer />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
