import { useMutation } from '@tanstack/react-query';

import { contactApi, extractApiErrorMessage } from '@/api/client';
import type { ContactInquirySummary, SubmitInquiryRequest } from '@/api/sdk';
import { TOAST_MESSAGES } from '@/constants/toast';
import { useToast } from '@/hooks/useToast';

export const useSubmitContactInquiryMutation = () => {
  const { showSuccess, showError } = useToast();

  return useMutation<ContactInquirySummary, unknown, SubmitInquiryRequest>({
    mutationFn: (payload) => contactApi.submitInquiry(payload),
    onSuccess: () => {
      showSuccess(TOAST_MESSAGES.inquirySubmittedSuccess);
    },
    onError: (error: unknown) => {
      showError(extractApiErrorMessage(error));
    },
  });
};
