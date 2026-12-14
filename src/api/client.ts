import axios, { type AxiosError } from 'axios';

import {
  AuthApi,
  type AuthResponse,
  type CheckEmailRequest,
  Configuration,
  type ErrorGroupListResponse,
  type ErrorResponse,
  type ForgotPasswordRequest,
  type GetWorkspaceAnalyticsGranularityEnum,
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
  LogsApi,
  type MessageResponse,
  type RegisterRequest,
  type ResetPasswordRequest,
  type UserProfile,
  type VerifyOtpRequest,
  type VerifyOtpResponse,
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

const sdkConfig = new Configuration({
  basePath: apiBasePath,
});

const sdkAuthApi = new AuthApi(sdkConfig, apiBasePath, apiClient);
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
