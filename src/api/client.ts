import axios, { type AxiosError } from 'axios';

import {
  AuthApi,
  type AuthResponse,
  type CheckEmailRequest,
  Configuration,
  type ErrorResponse,
  type ForgotPasswordRequest,
  type LoginRequest,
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
