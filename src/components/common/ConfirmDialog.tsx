import type { ReactElement } from 'react';

import { AppButton } from '@/components/common/AppButton';

export type ConfirmDialogProps = {
  readonly title: string;
  readonly message: string;
  readonly confirmLabel: string;
  readonly cancelLabel: string;
  readonly isSubmitting: boolean;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
};

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel,
  isSubmitting,
  onConfirm,
  onCancel,
}: ConfirmDialogProps): ReactElement {
  return (
    <div className="bg-canvas/80 fixed inset-0 z-50 flex items-center justify-center p-4">
      <section
        role="dialog"
        aria-modal="true"
        className="bg-surface border-hairline w-full max-w-md rounded-xl border p-6"
      >
        <h2 className="text-ink text-base font-bold">{title}</h2>
        <p className="text-ink-muted mt-2 text-xs leading-relaxed">{message}</p>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <AppButton variant="surface" size="sm" onClick={onCancel} disabled={isSubmitting}>
            {cancelLabel}
          </AppButton>
          <AppButton variant="danger" size="sm" onClick={onConfirm} disabled={isSubmitting}>
            {confirmLabel}
          </AppButton>
        </div>
      </section>
    </div>
  );
}
