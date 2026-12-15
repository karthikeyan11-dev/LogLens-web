import {
  type ReactElement,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { TOAST_CONFIG } from '@/constants/toast';
import { ToastViewportContainer } from '@/containers/common/ToastViewportContainer';
import { ToastContext } from '@/context/toastContextInstance';
import type { ToastContextValue, ToastItem, ToastVariant } from '@/types/toast';

export type ToastProviderProps = {
  readonly children: ReactNode;
};

export function ToastProvider({ children }: ToastProviderProps): ReactElement {
  const [toasts, setToasts] = useState<readonly ToastItem[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const nextIdRef = useRef(0);

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const enqueueToast = useCallback(
    (
      variant: ToastVariant,
      message: string,
      durationMs: number = TOAST_CONFIG.defaultDurationMs,
    ) => {
      const trimmed = message.trim();
      if (trimmed.length === 0) {
        return;
      }

      nextIdRef.current += 1;
      const id = `toast-${nextIdRef.current}`;
      const newToast: ToastItem = { id, variant, message: trimmed, durationMs };

      setToasts((prev) => {
        const next = [...prev, newToast];
        if (next.length > TOAST_CONFIG.maxVisible) {
          const evicted = next.slice(0, next.length - TOAST_CONFIG.maxVisible);
          for (const item of evicted) {
            const timer = timersRef.current.get(item.id);
            if (timer) {
              clearTimeout(timer);
              timersRef.current.delete(item.id);
            }
          }
          return next.slice(-TOAST_CONFIG.maxVisible);
        }
        return next;
      });

      const timer = setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, durationMs);
      timersRef.current.set(id, timer);
    },
    [],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  const showSuccess = useCallback(
    (message: string, durationMs?: number) => {
      enqueueToast('success', message, durationMs);
    },
    [enqueueToast],
  );

  const showError = useCallback(
    (message: string, durationMs?: number) => {
      enqueueToast('error', message, durationMs);
    },
    [enqueueToast],
  );

  const value = useMemo<ToastContextValue>(
    () => ({ toasts, showSuccess, showError, dismissToast }),
    [toasts, showSuccess, showError, dismissToast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewportContainer />
    </ToastContext.Provider>
  );
}
