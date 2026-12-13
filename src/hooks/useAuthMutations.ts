import { useMutation, type UseMutationResult } from '@tanstack/react-query';

import { authApi, extractApiErrorMessage } from '@/api/client';
import type {
  AuthResponse,
  CheckEmailPayload,
  ForgotPasswordPayload,
  LoginPayload,
  MessageResponse,
  RegisterPayload,
  ResetPasswordPayload,
  VerifyOtpPayload,
} from '@/types/auth';

type MutationCallbacks<TData> = {
  readonly onSuccess?: (data: TData) => void;
  readonly onError?: (message: string) => void;
};

export const useLoginMutation = (
  callbacks?: MutationCallbacks<AuthResponse>,
): UseMutationResult<AuthResponse, unknown, LoginPayload> =>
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
): UseMutationResult<AuthResponse, unknown, RegisterPayload> =>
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
): UseMutationResult<MessageResponse, unknown, ForgotPasswordPayload> =>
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
  callbacks?: MutationCallbacks<MessageResponse>,
): UseMutationResult<MessageResponse, unknown, VerifyOtpPayload> =>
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
): UseMutationResult<MessageResponse, unknown, CheckEmailPayload> =>
  useMutation({
    mutationFn: authApi.checkEmail,
    onSuccess: (data) => {
      callbacks?.onSuccess?.(data);
    },
    onError: (error) => {
      callbacks?.onError?.(extractApiErrorMessage(error));
    },
  });

export const useResetPasswordMutation = (
  callbacks?: MutationCallbacks<MessageResponse>,
): UseMutationResult<MessageResponse, unknown, ResetPasswordPayload> =>
  useMutation({
    mutationFn: authApi.resetPassword,
    onSuccess: (data) => {
      callbacks?.onSuccess?.(data);
    },
    onError: (error) => {
      callbacks?.onError?.(extractApiErrorMessage(error));
    },
  });
