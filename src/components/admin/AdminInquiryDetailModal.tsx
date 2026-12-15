import { X } from 'lucide-react';
import type { ReactElement } from 'react';

import {
  type ContactInquirySummary,
  ContactInquirySummaryCategoryEnum,
  type ContactInquirySummaryStatusEnum,
} from '@/api/sdk';
import { AdminBadge } from '@/components/admin/AdminBadge';
import { AppButton } from '@/components/common/AppButton';
import { ADMIN_COPY, ADMIN_INQUIRIES_TRIAGE_OPTIONS } from '@/constants/admin';
import { formatDateTime } from '@/utils/formatters';

export type AdminInquiryDetailModalProps = {
  readonly inquiry: ContactInquirySummary | null;
  readonly isUpdating: boolean;
  readonly onClose: () => void;
  readonly onUpdateStatus: (inquiryId: string, status: ContactInquirySummaryStatusEnum) => void;
};

export function AdminInquiryDetailModal({
  inquiry,
  isUpdating,
  onClose,
  onUpdateStatus,
}: AdminInquiryDetailModalProps): ReactElement | null {
  if (!inquiry) {
    return null;
  }

  const isBug = inquiry.category === ContactInquirySummaryCategoryEnum.BugReport;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
    >
      <div className="bg-surface border-hairline max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border p-5 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <AdminBadge
                label={
                  isBug
                    ? ADMIN_COPY.inquiries.categories.bugReport
                    : ADMIN_COPY.inquiries.categories.discussion
                }
                tone={isBug ? 'danger' : 'neutral'}
              />
              <span className="text-ink-subtle text-xs">
                {ADMIN_COPY.inquiries.detailModal.submittedLabel}:{' '}
                {formatDateTime(inquiry.createdAt)}
              </span>
            </div>
            <h2 id="inquiry-detail-title" className="text-ink text-lg font-semibold">
              {inquiry.subject}
            </h2>
          </div>

          <AppButton
            variant="icon"
            ariaLabel={ADMIN_COPY.inquiries.actions.close}
            onClick={onClose}
            className="text-ink-muted hover:text-ink p-1"
          >
            <X className="h-5 w-5" />
          </AppButton>
        </div>

        <div className="border-hairline bg-canvas mt-4 rounded-xl border p-3.5 text-xs">
          <p className="text-ink-muted">
            <span className="text-ink font-semibold">
              {ADMIN_COPY.inquiries.detailModal.fromLabel}:
            </span>{' '}
            {inquiry.name} ({inquiry.email})
          </p>
          {inquiry.resolvedAt ? (
            <p className="text-badge-success mt-1">
              {ADMIN_COPY.inquiries.detailModal.resolvedLabel}: {formatDateTime(inquiry.resolvedAt)}
            </p>
          ) : null}
        </div>

        <div className="mt-4">
          <p className="text-ink-subtle text-xs font-semibold tracking-wider uppercase">
            {ADMIN_COPY.inquiries.detailModal.messageLabel}
          </p>
          <p className="border-hairline bg-canvas text-ink mt-1.5 rounded-xl border p-3.5 text-sm leading-relaxed whitespace-pre-wrap">
            {inquiry.message}
          </p>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-ink-subtle mb-1.5 text-xs font-semibold tracking-wider uppercase">
              {ADMIN_COPY.inquiries.detailModal.triageLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {ADMIN_INQUIRIES_TRIAGE_OPTIONS.map((opt) => {
                const isCurrent = inquiry.status === opt.value;
                return (
                  <AppButton
                    key={opt.value}
                    variant={isCurrent ? 'primary' : 'surface'}
                    size="sm"
                    disabled={isUpdating || isCurrent}
                    onClick={() => {
                      onUpdateStatus(inquiry.id, opt.value);
                    }}
                  >
                    {opt.label}
                  </AppButton>
                );
              })}
            </div>
          </div>

          <AppButton variant="surface" size="sm" onClick={onClose}>
            {ADMIN_COPY.inquiries.actions.close}
          </AppButton>
        </div>
      </div>
    </div>
  );
}
