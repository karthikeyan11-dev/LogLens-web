export const APP_ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  verifyOtp: '/verify-otp',
  dashboard: '/dashboard',
  dashboardFiles: '/dashboard/files',
  dashboardEntries: '/dashboard/entries',
  dashboardFileDetail: '/dashboard/files/:fileId',
  dashboardAdmin: '/dashboard/admin',
  dashboardAdminUsers: '/dashboard/admin/users',
  dashboardAdminInquiries: '/dashboard/admin/inquiries',
} as const;

export const buildFileDetailRoute = (fileId: string): string => `/dashboard/files/${fileId}`;
