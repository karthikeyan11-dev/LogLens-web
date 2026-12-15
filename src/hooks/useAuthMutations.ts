import { useMutation, type UseMutationResult } from '@tanstack/react-query';

import { authApi, extractApiErrorMessage } from '@/api/client';
import type {
  AuthResponse,
  CheckEmailRequest,
  ForgotPasswordRequest,
  LoginRequest,
  LogoutRequest,
  MessageResponse,
  RegisterRequest,
  ResetPasswordRequest,
  SendSignupOtpRequest,
  VerifyOtpRequest,
  VerifyOtpResponse,
  VerifySignupOtpResponse,
} from '@/api/sdk';

type MutationCallbacks<TData> = {
  readonly onSuccess?: (data: TData) => void;
  readonly onError?: (message: string) => void;
};

export const useLoginMutation = (
  callbacks?: MutationCallbacks<AuthResponse>,
): UseMutationResult<AuthResponse, unknown, LoginRequest> =>
  useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      callbacks?.onSuccess?.(data);
    },
    onError: (error) => {
      callbacks?.onError?.(extractApiErrorMessage(error));
    },
  });

export const useRegisterMutation = (
  callbacks?: MutationCallbacks<AuthResponse>,
): UseMutationResult<AuthResponse, unknown, RegisterRequest> =>
  useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      callbacks?.onSuccess?.(data);
    },
    onError: (error) => {
      callbacks?.onError?.(extractApiErrorMessage(error));
    },
  });

export const useForgotPasswordMutation = (
  callbacks?: MutationCallbacks<MessageResponse>,
): UseMutationResult<MessageResponse, unknown, ForgotPasswordRequest> =>
  useMutation({
    mutationFn: authApi.requestPasswordReset,
    onSuccess: (data) => {
      callbacks?.onSuccess?.(data);
    },
    onError: (error) => {
      callbacks?.onError?.(extractApiErrorMessage(error));
    },
  });

export const useVerifyOtpMutation = (
  callbacks?: MutationCallbacks<VerifyOtpResponse>,
): UseMutationResult<VerifyOtpResponse, unknown, VerifyOtpRequest> =>
  useMutation({
    mutationFn: authApi.verifyOtp,
    onSuccess: (data) => {
      callbacks?.onSuccess?.(data);
    },
    onError: (error) => {
      callbacks?.onError?.(extractApiErrorMessage(error));
    },
  });

export const useCheckEmailMutation = (
  callbacks?: MutationCallbacks<MessageResponse>,
): UseMutationResult<MessageResponse, unknown, CheckEmailRequest> =>
  useMutation({
    mutationFn: authApi.checkEmail,
    onSuccess: (data) => {
      callbacks?.onSuccess?.(data);
    },
    onError: (error) => {
      callbacks?.onError?.(extractApiErrorMessage(error));
    },
  });

export const useSendSignupOtpMutation = (
  callbacks?: MutationCallbacks<MessageResponse>,
): UseMutationResult<MessageResponse, unknown, SendSignupOtpRequest> =>
  useMutation({
    mutationFn: authApi.sendSignupOtp,
    onSuccess: (data) => {
      callbacks?.onSuccess?.(data);
    },
    onError: (error) => {
      callbacks?.onError?.(extractApiErrorMessage(error));
    },
  });

export const useVerifySignupOtpMutation = (
  callbacks?: MutationCallbacks<VerifySignupOtpResponse>,
): UseMutationResult<VerifySignupOtpResponse, unknown, VerifyOtpRequest> =>
  useMutation({
    mutationFn: authApi.verifySignupOtp,
    onSuccess: (data) => {
      callbacks?.onSuccess?.(data);
    },
    onError: (error) => {
      callbacks?.onError?.(extractApiErrorMessage(error));
    },
  });

export const useResetPasswordMutation = (
  callbacks?: MutationCallbacks<MessageResponse>,
): UseMutationResult<MessageResponse, unknown, ResetPasswordRequest> =>
  useMutation({
    mutationFn: authApi.resetPassword,
    onSuccess: (data) => {
      callbacks?.onSuccess?.(data);
    },
    onError: (error) => {
      callbacks?.onError?.(extractApiErrorMessage(error));
    },
  });

export const useLogoutMutation = (): UseMutationResult<
  MessageResponse,
  unknown,
  LogoutRequest | undefined
> =>
  useMutation({
    mutationFn: authApi.logout,
  });
