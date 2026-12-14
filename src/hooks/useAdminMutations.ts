import { useMutation, useQueryClient } from '@tanstack/react-query';

import { adminApi, extractApiErrorMessage } from '@/api/client';
import type { AdminUserSummary } from '@/api/sdk';
import { TOAST_MESSAGES } from '@/constants/toast';
import { ADMIN_QUERY_KEYS } from '@/hooks/useAdminQueries';
import { useToast } from '@/hooks/useToast';

export type UpdateAdminUserStatusVariables = {
  readonly userId: string;
  readonly isActive: boolean;
};

export const useUpdateAdminUserStatusMutation = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToast();

  return useMutation<AdminUserSummary, unknown, UpdateAdminUserStatusVariables>({
    mutationFn: ({ userId, isActive }) => adminApi.updateUserStatus(userId, { isActive }),
    onSuccess: (updatedUser) => {
      showSuccess(
        updatedUser.isActive
          ? TOAST_MESSAGES.userActivatedSuccess
          : TOAST_MESSAGES.userDeactivatedSuccess,
      );
      void queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.usersRoot });
      void queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.metrics });
    },
    onError: (error: unknown) => {
      showError(extractApiErrorMessage(error));
    },
  });
};
