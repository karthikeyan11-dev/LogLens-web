import { Upload, X } from 'lucide-react';
import type { ChangeEvent, ReactElement, SyntheticEvent } from 'react';

import { AppButton } from '@/components/common/AppButton';
import { LoadingIndicator } from '@/components/common/LoadingIndicator';
import { LOG_UPLOAD_ALLOWED_EXTENSIONS, LOG_UPLOAD_COPY } from '@/constants/logs';
import { formatBytes } from '@/utils/formatters';

export type LogUploadModalViewProps = {
  readonly selectedFile: File | null;
  readonly validationError: string | null;
  readonly isSubmitting: boolean;
  readonly onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly onSubmit: (event: SyntheticEvent<HTMLFormElement>) => void;
  readonly onClose: () => void;
};

export function LogUploadModalView({
  selectedFile,
  validationError,
  isSubmitting,
  onFileChange,
  onSubmit,
  onClose,
}: LogUploadModalViewProps): ReactElement {
  return (
    <div className="bg-canvas/80 fixed inset-0 z-50 flex items-center justify-center p-4">
      <section
        role="dialog"
        aria-modal="true"
        className="bg-surface border-hairline w-full max-w-lg rounded-xl border p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-ink text-lg font-bold">{LOG_UPLOAD_COPY.title}</h2>
            <p className="text-ink-muted mt-1 text-xs">{LOG_UPLOAD_COPY.subtitle}</p>
          </div>
          <AppButton
            variant="icon"
            ariaLabel={LOG_UPLOAD_COPY.cancelLabel}
            onClick={onClose}
            className="text-ink-subtle hover:text-ink p-1"
          >
            <X className="h-4 w-4" />
          </AppButton>
        </div>

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <label className="border-hairline bg-surface-elevated hover:border-brand flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-8 text-center">
            <Upload className="text-brand h-6 w-6" />
            <span className="text-ink mt-2 text-sm font-medium">
              {LOG_UPLOAD_COPY.dropzoneTitle}
            </span>
            <span className="text-ink-subtle mt-1 text-xs">{LOG_UPLOAD_COPY.dropzoneHint}</span>
            <input
              type="file"
              accept={LOG_UPLOAD_ALLOWED_EXTENSIONS.join(',')}
              onChange={onFileChange}
              className="sr-only"
            />
          </label>

          {selectedFile ? (
            <div className="border-hairline bg-surface-elevated rounded-lg border px-3.5 py-2.5 text-xs">
              <span className="text-ink-subtle">{LOG_UPLOAD_COPY.selectedFileLabel}: </span>
              <span className="text-ink font-semibold">{selectedFile.name}</span>
              <span className="text-ink-subtle ml-2 tabular-nums">
                ({formatBytes(selectedFile.size)})
              </span>
            </div>
          ) : null}

          {validationError ? (
            <p role="alert" className="text-badge-danger text-xs font-medium">
              {validationError}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <AppButton variant="surface" size="sm" onClick={onClose} disabled={isSubmitting}>
              {LOG_UPLOAD_COPY.cancelLabel}
            </AppButton>
            <AppButton type="submit" variant="primary" size="sm" disabled={isSubmitting}>
              {isSubmitting ? (
                <LoadingIndicator variant="inline" label={LOG_UPLOAD_COPY.submittingLabel} />
              ) : (
                LOG_UPLOAD_COPY.submitLabel
              )}
            </AppButton>
          </div>
        </form>
      </section>
    </div>
  );
}
