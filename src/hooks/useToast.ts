import { useContext } from 'react';

import { ToastContext } from '@/context/toastContextInstance';
import type { ToastContextValue } from '@/types/toast';

export const useToast = (): ToastContextValue => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
};
