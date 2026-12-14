import { useMutation, useQueryClient } from '@tanstack/react-query';

import { extractApiErrorMessage, logsApi } from '@/api/client';
import type { LogFileSummary, MessageResponse } from '@/api/sdk';
import { LOG_TOAST_MESSAGES } from '@/constants/logs';
import { LOG_QUERY_KEYS } from '@/hooks/useLogQueries';
import { useToast } from '@/hooks/useToast';

export const useUploadLogFileMutation = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToast();

  return useMutation<LogFileSummary, unknown, File>({
    mutationFn: (file: File) => logsApi.uploadLogFile(file),
    onSuccess: () => {
      showSuccess(LOG_TOAST_MESSAGES.uploadQueuedSuccess);
      void queryClient.invalidateQueries({ queryKey: LOG_QUERY_KEYS.filesRoot });
    },
    onError: (error: unknown) => {
      showError(extractApiErrorMessage(error));
    },
  });
};

export const useDeleteLogFileMutation = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToast();

  return useMutation<MessageResponse, unknown, string>({
    mutationFn: (fileId: string) => logsApi.deleteLogFile(fileId),
    onSuccess: () => {
      showSuccess(LOG_TOAST_MESSAGES.deleteSuccess);
      void queryClient.invalidateQueries({ queryKey: LOG_QUERY_KEYS.filesRoot });
      void queryClient.invalidateQueries({ queryKey: LOG_QUERY_KEYS.entriesRoot });
      void queryClient.invalidateQueries({ queryKey: LOG_QUERY_KEYS.loggersRoot });
    },
    onError: (error: unknown) => {
      showError(extractApiErrorMessage(error));
    },
  });
};
