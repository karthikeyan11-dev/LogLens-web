import axios, { type AxiosError } from 'axios';

import { AUTH_VALIDATION_ERRORS } from '@/constants/auth';
import { STORAGE_KEYS } from '@/constants/storageKeys';
import { env } from '@/lib/env';
import type {
  AuthResponse,
  CheckEmailPayload,
  ForgotPasswordPayload,
  LoginPayload,
  MessageResponse,
  RegisterPayload,
  ResetPasswordPayload,
  UserProfile,
  VerifyOtpPayload,
} from '@/types/auth';

export const apiClient = axios.create({
  baseURL: `${env.apiBaseUrl}/api`,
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

type ApiErrorBody = {
  readonly message?: string;
};

export const extractApiErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<ApiErrorBody>;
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
  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
    return data;
  },
  register: async (payload: RegisterPayload): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
    return data;
  },
  checkEmail: async (payload: CheckEmailPayload): Promise<MessageResponse> => {
    const { data } = await apiClient.post<MessageResponse>('/auth/check-email', payload);
    return data;
  },
  getMe: async (): Promise<UserProfile> => {
    const { data } = await apiClient.get<UserProfile>('/auth/me');
    return data;
  },
  requestPasswordReset: async (payload: ForgotPasswordPayload): Promise<MessageResponse> => {
    const { data } = await apiClient.post<MessageResponse>('/auth/forgot-password', payload);
    return data;
  },
  verifyOtp: async (payload: VerifyOtpPayload): Promise<MessageResponse> => {
    const { data } = await apiClient.post<MessageResponse>('/auth/verify-otp', payload);
    return data;
  },
  resetPassword: async (payload: ResetPasswordPayload): Promise<MessageResponse> => {
    const { data } = await apiClient.post<MessageResponse>('/auth/reset-password', payload);
    return data;
  },
};
