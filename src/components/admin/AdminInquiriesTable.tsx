import { Check, Clock, Eye, RotateCcw } from 'lucide-react';
import type { ReactElement } from 'react';

import {
  type ContactInquirySummary,
  ContactInquirySummaryCategoryEnum,
  ContactInquirySummaryStatusEnum,
} from '@/api/sdk';
import { AdminBadge, type AdminBadgeTone } from '@/components/admin/AdminBadge';
import { AppButton } from '@/components/common/AppButton';
import { DataTable, type DataTableColumn } from '@/components/common/DataTable';
import { ADMIN_COPY } from '@/constants/admin';
import { formatDateTime } from '@/utils/formatters';

export type AdminInquiriesTableProps = {
  readonly inquiries: readonly ContactInquirySummary[];
  readonly isLoading: boolean;
  readonly errorMessage: string | null;
  readonly onRetry: () => void;
  readonly isUpdatingId: string | null;
  readonly onInspect: (inquiry: ContactInquirySummary) => void;
  readonly onUpdateStatus: (inquiryId: string, status: ContactInquirySummaryStatusEnum) => void;
};

const STATUS_BADGE_MAP: Record<
  ContactInquirySummaryStatusEnum,
  { label: string; tone: AdminBadgeTone }
> = {
  [ContactInquirySummaryStatusEnum.Open]: {
    label: ADMIN_COPY.inquiries.statuses.open,
    tone: 'brand',
  },
  [ContactInquirySummaryStatusEnum.InReview]: {
    label: ADMIN_COPY.inquiries.statuses.inReview,
    tone: 'neutral',
  },
  [ContactInquirySummaryStatusEnum.Resolved]: {
    label: ADMIN_COPY.inquiries.statuses.resolved,
    tone: 'success',
  },
};

export function AdminInquiriesTable({
  inquiries,
  isLoading,
  errorMessage,
  onRetry,
  isUpdatingId,
  onInspect,
  onUpdateStatus,
}: AdminInquiriesTableProps): ReactElement {
  const columns: readonly DataTableColumn<ContactInquirySummary>[] = [
    {
      key: 'sender',
      header: ADMIN_COPY.inquiries.columns.sender,
      render: (inquiry) => (
        <div className="min-w-[150px]">
          <p className="text-ink truncate text-sm font-medium">{inquiry.name}</p>
          <p className="text-ink-subtle truncate text-xs">{inquiry.email}</p>
        </div>
      ),
    },
    {
      key: 'topic',
      header: ADMIN_COPY.inquiries.columns.topic,
      render: (inquiry) => {
        const isBug = inquiry.category === ContactInquirySummaryCategoryEnum.BugReport;
        return (
          <AdminBadge
            label={
              isBug
                ? ADMIN_COPY.inquiries.categories.bugReport
                : ADMIN_COPY.inquiries.categories.discussion
            }
            tone={isBug ? 'danger' : 'neutral'}
          />
        );
      },
    },
    {
      key: 'subject',
      header: ADMIN_COPY.inquiries.columns.subject,
      render: (inquiry) => (
        <div className="max-w-[260px] sm:max-w-[340px]">
          <p className="text-ink truncate text-sm font-medium">{inquiry.subject}</p>
          <p className="text-ink-subtle truncate text-xs">{inquiry.message}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: ADMIN_COPY.inquiries.columns.status,
      render: (inquiry) => {
        const badge = STATUS_BADGE_MAP[inquiry.status];
        return <AdminBadge label={badge.label} tone={badge.tone} showDot />;
      },
    },
    {
      key: 'submitted',
      header: ADMIN_COPY.inquiries.columns.submitted,
      render: (inquiry) => (
        <span className="text-ink-muted text-xs whitespace-nowrap">
          {formatDateTime(inquiry.createdAt)}
        </span>
      ),
    },
    {
      key: 'action',
      header: ADMIN_COPY.inquiries.columns.action,
      align: 'right',
      render: (inquiry) => {
        const isBusy = isUpdatingId === inquiry.id;
        return (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <AppButton
              variant="surface"
              size="sm"
              leftIcon={<Eye className="h-3.5 w-3.5" />}
              onClick={() => {
                onInspect(inquiry);
              }}
            >
              {ADMIN_COPY.inquiries.actions.inspect}
            </AppButton>
            {inquiry.status === ContactInquirySummaryStatusEnum.Open ? (
              <AppButton
                variant="surface"
                size="sm"
                disabled={isBusy}
                leftIcon={<Clock className="h-3.5 w-3.5" />}
                onClick={() => {
                  onUpdateStatus(inquiry.id, ContactInquirySummaryStatusEnum.InReview);
                }}
              >
                {ADMIN_COPY.inquiries.actions.markInReview}
              </AppButton>
            ) : null}
            {inquiry.status !== ContactInquirySummaryStatusEnum.Resolved ? (
              <AppButton
                variant="surface"
                size="sm"
                disabled={isBusy}
                leftIcon={<Check className="h-3.5 w-3.5" />}
                onClick={() => {
                  onUpdateStatus(inquiry.id, ContactInquirySummaryStatusEnum.Resolved);
                }}
                className="border-badge-success/30 text-badge-success hover:bg-badge-success-surface"
              >
                {ADMIN_COPY.inquiries.actions.markResolved}
              </AppButton>
            ) : (
              <AppButton
                variant="surface"
                size="sm"
                disabled={isBusy}
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={() => {
                  onUpdateStatus(inquiry.id, ContactInquirySummaryStatusEnum.Open);
                }}
              >
                {ADMIN_COPY.inquiries.actions.reopen}
              </AppButton>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={inquiries}
      getRowKey={(inquiry) => inquiry.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      skeletonRows={6}
      emptyTitle={ADMIN_COPY.inquiries.emptyTitle}
      emptyDescription={ADMIN_COPY.inquiries.emptyDescription}
    />
  );
}
