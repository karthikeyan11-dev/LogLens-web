import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

import {
  AdminApi,
  type AdminInquiryListResponse,
  type AdminMetricsResponse,
  type AdminUserListResponse,
  type AdminUserSummary,
  AuthApi,
  type AuthResponse,
  type CheckEmailRequest,
  Configuration,
  ContactApi,
  type ContactInquirySummary,
  type ErrorGroupListResponse,
  type ErrorResponse,
  type ForgotPasswordRequest,
  type GetWorkspaceAnalyticsGranularityEnum,
  type ListAdminInquiriesCategoryEnum,
  type ListAdminInquiriesLimitEnum,
  type ListAdminInquiriesStatusEnum,
  type ListAdminUsersLimitEnum,
  type ListAdminUsersRoleEnum,
  type ListAdminUsersSortByEnum,
  type ListAdminUsersSortOrderEnum,
  type ListAllLogEntriesLimitEnum,
  type ListAllLogEntriesSeverityEnum,
  type ListAllLogEntriesSortByEnum,
  type ListAllLogEntriesSortOrderEnum,
  type ListFileErrorGroupsSeverityEnum,
  type ListFileErrorGroupsSortByEnum,
  type ListLogFilesSortByEnum,
  type ListLogFilesSortOrderEnum,
  type ListLogFilesStatusEnum,
  type LogAnalyticsResponse,
  type LogEntryListResponse,
  type LogFileListResponse,
  type LogFileSummary,
  type LoggersResponse,
  type LoginRequest,
  type LogoutRequest,
  LogsApi,
  type MessageResponse,
  type RefreshTokenRequest,
  type RegisterRequest,
  type ResetPasswordRequest,
  type SendSignupOtpRequest,
  type SubmitInquiryRequest,
  type UpdateInquiryStatusRequest,
  type UpdateUserStatusRequest,
  type UserProfile,
  type VerifyOtpRequest,
  type VerifyOtpResponse,
  type VerifySignupOtpResponse,
} from '@/api/sdk';
import { AUTH_VALIDATION_ERRORS } from '@/constants/auth';
import { STORAGE_KEYS } from '@/constants/storageKeys';
import { env } from '@/lib/env';

export type ListLogFilesParams = {
  readonly cursor?: string | undefined;
  readonly limit?: number | undefined;
  readonly search?: string | undefined;
  readonly status?: ListLogFilesStatusEnum | undefined;
  readonly fromDate?: string | undefined;
  readonly toDate?: string | undefined;
  readonly sortBy?: ListLogFilesSortByEnum | undefined;
  readonly sortOrder?: ListLogFilesSortOrderEnum | undefined;
};

export type ListLogEntriesParams = {
  readonly cursor?: string | undefined;
  readonly limit?: ListAllLogEntriesLimitEnum | undefined;
  readonly fileId?: string | undefined;
  readonly search?: string | undefined;
  readonly severity?: ListAllLogEntriesSeverityEnum | undefined;
  readonly isMalformed?: boolean | undefined;
  readonly logger?: string | undefined;
  readonly fingerprint?: string | undefined;
  readonly fromDate?: string | undefined;
  readonly toDate?: string | undefined;
  readonly sortBy?: ListAllLogEntriesSortByEnum | undefined;
  readonly sortOrder?: ListAllLogEntriesSortOrderEnum | undefined;
};

export type ListLogEntryLoggersParams = {
  readonly fileId?: string | undefined;
  readonly search?: string | undefined;
  readonly page?: number | undefined;
  readonly limit?: number | undefined;
};

export type ListFileErrorGroupsParams = {
  readonly severity?: ListFileErrorGroupsSeverityEnum | undefined;
  readonly sortBy?: ListFileErrorGroupsSortByEnum | undefined;
  readonly page?: number | undefined;
  readonly limit?: number | undefined;
};

export type CsvExportDownload = {
  readonly blob: Blob;
  readonly filename: string;
};

export type ListAdminUsersParams = {
  readonly page?: number | undefined;
  readonly limit?: ListAdminUsersLimitEnum | undefined;
  readonly search?: string | undefined;
  readonly role?: ListAdminUsersRoleEnum | undefined;
  readonly isActive?: boolean | undefined;
  readonly sortBy?: ListAdminUsersSortByEnum | undefined;
  readonly sortOrder?: ListAdminUsersSortOrderEnum | undefined;
};

export type ListAdminInquiriesParams = {
  readonly page?: number | undefined;
  readonly limit?: ListAdminInquiriesLimitEnum | undefined;
  readonly category?: ListAdminInquiriesCategoryEnum | undefined;
  readonly status?: ListAdminInquiriesStatusEnum | undefined;
  readonly search?: string | undefined;
};

type CustomAxiosRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

export const ACCESS_TOKEN_REFRESHED_EVENT = 'auth:access-token-refreshed';
export const AUTH_SESSION_EXPIRED_EVENT = 'auth:session-expired';

const PUBLIC_AUTH_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/register/send-otp',
  '/auth/register/verify-otp',
  '/auth/check-email',
  '/auth/forgot-password',
  '/auth/verify-otp',
  '/auth/reset-password',
  '/auth/refresh',
  '/contact',
];

const apiBasePath = `${env.apiBaseUrl}/api`;

export const apiClient = axios.create({
  baseURL: apiBasePath,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let pendingRequests: {
  resolve: (token: string) => void;
  reject: (error: Error) => void;
}[] = [];

const clearStoredSessionAndNotify = (): void => {
  localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  window.dispatchEvent(new CustomEvent(AUTH_SESSION_EXPIRED_EVENT));
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as CustomAxiosRequestConfig | undefined;

    if (error.response?.status === 401) {
      const isPublicAuthEndpoint = PUBLIC_AUTH_PATHS.some((path) =>
        originalRequest?.url?.includes(path),
      );

      if (isPublicAuthEndpoint) {
        return Promise.reject(error instanceof Error ? error : new Error(String(error)));
      }

      if (originalRequest && !originalRequest._retry) {
        originalRequest._retry = true;
        const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);

        if (refreshToken) {
          if (isRefreshing) {
            return new Promise((resolve, reject) => {
              pendingRequests.push({
                resolve: (token: string) => {
                  originalRequest.headers.Authorization = `Bearer ${token}`;
                  resolve(apiClient(originalRequest));
                },
                reject,
              });
            });
          }

          isRefreshing = true;
          try {
            const response = await axios.post<AuthResponse>(`${apiBasePath}/auth/refresh`, {
              refreshToken,
            });
            const { token: newAccessToken, refreshToken: newRefreshToken } = response.data;

            localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, newAccessToken);
            localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);
            window.dispatchEvent(
              new CustomEvent(ACCESS_TOKEN_REFRESHED_EVENT, { detail: newAccessToken }),
            );

            isRefreshing = false;
            pendingRequests.forEach(({ resolve }) => {
              resolve(newAccessToken);
            });
            pendingRequests = [];

            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            return await apiClient(originalRequest);
          } catch (refreshError) {
            isRefreshing = false;
            const queued = pendingRequests;
            pendingRequests = [];

            const refreshStatus = axios.isAxiosError(refreshError)
              ? refreshError.response?.status
              : undefined;
            const isTerminalAuthError = refreshStatus === 401 || refreshStatus === 403;

            if (!isTerminalAuthError) {
              const retryableError =
                refreshError instanceof Error ? refreshError : new Error('Token refresh failed');
              queued.forEach(({ reject }) => {
                reject(retryableError);
              });
              return Promise.reject(retryableError);
            }

            const unauthorizedError = new Error('Unauthorized');
            queued.forEach(({ reject }) => {
              reject(unauthorizedError);
            });
          }
        }
      }

      clearStoredSessionAndNotify();
      return Promise.reject(new Error('Unauthorized'));
    }

    return Promise.reject(error instanceof Error ? error : new Error(String(error)));
  },
);

const sdkConfig = new Configuration({
  basePath: apiBasePath,
});

const sdkAdminApi = new AdminApi(sdkConfig, apiBasePath, apiClient);
const sdkAuthApi = new AuthApi(sdkConfig, apiBasePath, apiClient);
const sdkContactApi = new ContactApi(sdkConfig, apiBasePath, apiClient);
const sdkLogsApi = new LogsApi(sdkConfig, apiBasePath, apiClient);

export const extractApiErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<Partial<ErrorResponse>>;
    const serverMessage = axiosErr.response?.data.message;
    if (typeof serverMessage === 'string' && serverMessage.length > 0) {
      return serverMessage;
    }
  }
  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }
  return AUTH_VALIDATION_ERRORS.genericRequestFailed;
};

export const authApi = {
  login: async (payload: LoginRequest): Promise<AuthResponse> => {
    const { data } = await sdkAuthApi.loginUser(payload);
    return data;
  },
  register: async (payload: RegisterRequest): Promise<AuthResponse> => {
    const { data } = await sdkAuthApi.registerUser(payload);
    return data;
  },
  sendSignupOtp: async (payload: SendSignupOtpRequest): Promise<MessageResponse> => {
    const { data } = await sdkAuthApi.sendSignupOtp(payload);
    return data;
  },
  verifySignupOtp: async (payload: VerifyOtpRequest): Promise<VerifySignupOtpResponse> => {
    const { data } = await sdkAuthApi.verifySignupOtp(payload);
    return data;
  },
  checkEmail: async (payload: CheckEmailRequest): Promise<MessageResponse> => {
    const { data } = await sdkAuthApi.checkEmail(payload);
    return data;
  },
  getMe: async (): Promise<UserProfile> => {
    const { data } = await sdkAuthApi.getMe();
    return data;
  },
  requestPasswordReset: async (payload: ForgotPasswordRequest): Promise<MessageResponse> => {
    const { data } = await sdkAuthApi.forgotPassword(payload);
    return data;
  },
  verifyOtp: async (payload: VerifyOtpRequest): Promise<VerifyOtpResponse> => {
    const { data } = await sdkAuthApi.verifyOtp(payload);
    return data;
  },
  resetPassword: async (payload: ResetPasswordRequest): Promise<MessageResponse> => {
    const { data } = await sdkAuthApi.resetPassword(payload);
    return data;
  },
  refreshToken: async (payload: RefreshTokenRequest): Promise<AuthResponse> => {
    const { data } = await sdkAuthApi.refreshToken(payload);
    return data;
  },
  logout: async (payload?: LogoutRequest): Promise<MessageResponse> => {
    const { data } = await sdkAuthApi.logoutUser(payload);
    return data;
  },
};

export const logsApi = {
  uploadLogFile: async (file: File): Promise<LogFileSummary> => {
    const { data } = await sdkLogsApi.uploadLogFile(file);
    return data;
  },
  listLogFiles: async (params: ListLogFilesParams = {}): Promise<LogFileListResponse> => {
    const { data } = await sdkLogsApi.listLogFiles(
      params.cursor,
      params.limit,
      params.search,
      params.status,
      params.fromDate,
      params.toDate,
      params.sortBy,
      params.sortOrder,
    );
    return data;
  },
  getLogFileById: async (fileId: string): Promise<LogFileSummary> => {
    const { data } = await sdkLogsApi.getLogFileById(fileId);
    return data;
  },
  deleteLogFile: async (fileId: string): Promise<MessageResponse> => {
    const { data } = await sdkLogsApi.deleteLogFile(fileId);
    return data;
  },
  listAllLogEntries: async (params: ListLogEntriesParams = {}): Promise<LogEntryListResponse> => {
    const { data } = await sdkLogsApi.listAllLogEntries(
      params.cursor,
      params.limit,
      params.fileId,
      params.search,
      params.severity,
      params.isMalformed,
      params.logger,
      params.fingerprint,
      params.fromDate,
      params.toDate,
      params.sortBy,
      params.sortOrder,
    );
    return data;
  },
  listLogFileEntries: async (
    fileId: string,
    params: Omit<ListLogEntriesParams, 'fileId'> = {},
  ): Promise<LogEntryListResponse> => {
    const { data } = await sdkLogsApi.listLogFileEntries(
      fileId,
      params.cursor,
      params.limit,
      params.search,
      params.severity,
      params.isMalformed,
      params.logger,
      params.fingerprint,
      params.fromDate,
      params.toDate,
      params.sortBy,
      params.sortOrder,
    );
    return data;
  },
  listLogEntryLoggers: async (params: ListLogEntryLoggersParams = {}): Promise<LoggersResponse> => {
    const { data } = await sdkLogsApi.listLogEntryLoggers(
      params.fileId,
      params.search,
      params.page,
      params.limit,
    );
    return data;
  },
  getWorkspaceAnalytics: async (
    granularity?: GetWorkspaceAnalyticsGranularityEnum,
  ): Promise<LogAnalyticsResponse> => {
    const { data } = await sdkLogsApi.getWorkspaceAnalytics(granularity);
    return data;
  },
  getFileAnalytics: async (
    fileId: string,
    granularity?: GetWorkspaceAnalyticsGranularityEnum,
  ): Promise<LogAnalyticsResponse> => {
    const { data } = await sdkLogsApi.getFileAnalytics(fileId, granularity);
    return data;
  },
  listFileErrorGroups: async (
    fileId: string,
    params: ListFileErrorGroupsParams = {},
  ): Promise<ErrorGroupListResponse> => {
    const { data } = await sdkLogsApi.listFileErrorGroups(
      fileId,
      params.severity,
      params.sortBy,
      params.page,
      params.limit,
    );
    return data;
  },
  exportLogFileCsv: async (fileId: string): Promise<CsvExportDownload> => {
    const response = await sdkLogsApi.exportLogFileCsv(fileId, { responseType: 'blob' });
    const disposition = String(response.headers['content-disposition'] ?? '');
    const match = /filename="([^"]+)"/.exec(disposition);
    const filename = match?.[1] ?? 'investigation-report.csv';
    const rawData: unknown = response.data;
    const blob =
      rawData instanceof Blob
        ? rawData
        : new Blob([String(rawData)], { type: 'text/csv;charset=utf-8' });
    return { blob, filename };
  },
};

export const adminApi = {
  getMetrics: async (): Promise<AdminMetricsResponse> => {
    const { data } = await sdkAdminApi.getAdminMetrics();
    return data;
  },
  listUsers: async (params: ListAdminUsersParams = {}): Promise<AdminUserListResponse> => {
    const { data } = await sdkAdminApi.listAdminUsers(
      params.page,
      params.limit,
      params.search,
      params.role,
      params.isActive,
      params.sortBy,
      params.sortOrder,
    );
    return data;
  },
  updateUserStatus: async (
    userId: string,
    payload: UpdateUserStatusRequest,
  ): Promise<AdminUserSummary> => {
    const { data } = await sdkAdminApi.updateAdminUserStatus(userId, payload);
    return data;
  },
  listInquiries: async (
    params: ListAdminInquiriesParams = {},
  ): Promise<AdminInquiryListResponse> => {
    const { data } = await sdkAdminApi.listAdminInquiries(
      params.page,
      params.limit,
      params.category,
      params.status,
      params.search,
    );
    return data;
  },
  updateInquiryStatus: async (
    inquiryId: string,
    payload: UpdateInquiryStatusRequest,
  ): Promise<ContactInquirySummary> => {
    const { data } = await sdkAdminApi.updateAdminInquiryStatus(inquiryId, payload);
    return data;
  },
};

export const contactApi = {
  submitInquiry: async (payload: SubmitInquiryRequest): Promise<ContactInquirySummary> => {
    const { data } = await sdkContactApi.submitContactInquiry(payload);
    return data;
  },
};
