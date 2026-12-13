export type ToastVariant = 'success' | 'error';

export type ToastItem = {
  readonly id: string;
  readonly variant: ToastVariant;
  readonly message: string;
  readonly durationMs: number;
};

export type ToastContextValue = {
  readonly toasts: readonly ToastItem[];
  readonly showSuccess: (message: string, durationMs?: number) => void;
  readonly showError: (message: string, durationMs?: number) => void;
  readonly dismissToast: (id: string) => void;
};
