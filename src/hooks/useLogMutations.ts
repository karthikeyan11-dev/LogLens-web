import { useMutation, useQueryClient } from '@tanstack/react-query';

import { type CsvExportDownload, extractApiErrorMessage, logsApi } from '@/api/client';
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
      void queryClient.invalidateQueries({ queryKey: LOG_QUERY_KEYS.analyticsRoot });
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
      void queryClient.invalidateQueries({ queryKey: LOG_QUERY_KEYS.analyticsRoot });
      void queryClient.invalidateQueries({ queryKey: LOG_QUERY_KEYS.errorGroupsRoot });
    },
    onError: (error: unknown) => {
      showError(extractApiErrorMessage(error));
    },
  });
};

export const useExportLogFileCsvMutation = () => {
  const { showSuccess, showError } = useToast();

  return useMutation<CsvExportDownload, unknown, string>({
    mutationFn: (fileId: string) => logsApi.exportLogFileCsv(fileId),
    onSuccess: ({ blob, filename }) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showSuccess(LOG_TOAST_MESSAGES.exportCsvSuccess);
    },
    onError: (error: unknown) => {
      showError(extractApiErrorMessage(error));
    },
  });
};
