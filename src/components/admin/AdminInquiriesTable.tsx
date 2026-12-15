import { Eye, Lock } from 'lucide-react';
import type { ReactElement } from 'react';

import {
  type ContactInquirySummary,
  ContactInquirySummaryCategoryEnum,
  ContactInquirySummaryStatusEnum,
} from '@/api/sdk';
import { AdminBadge, type AdminBadgeTone } from '@/components/admin/AdminBadge';
import { AppButton } from '@/components/common/AppButton';
import { DataTable, type DataTableColumn } from '@/components/common/DataTable';
import { ADMIN_COPY, ADMIN_INQUIRIES_TRANSITION_OPTIONS } from '@/constants/admin';
import { AppSelectContainer } from '@/containers/common/AppSelectContainer';
import { formatDateTime } from '@/utils/formatters';

export type AdminInquiriesTableProps = {
  readonly inquiries: readonly ContactInquirySummary[];
  readonly isLoading: boolean;
  readonly errorMessage: string | null;
  readonly onRetry: () => void;
  readonly isUpdatingId: string | null;
  readonly onInspect: (inquiry: ContactInquirySummary) => void;
  readonly onRequestStatusUpdate: (
    inquiry: ContactInquirySummary,
    status: ContactInquirySummaryStatusEnum,
  ) => void;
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
  onRequestStatusUpdate,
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
        const transitionOptions = ADMIN_INQUIRIES_TRANSITION_OPTIONS[inquiry.status];
        const rowIndex = inquiries.indexOf(inquiry);
        const menuPlacement =
          inquiries.length > 2 && rowIndex >= inquiries.length - 2 ? 'top' : 'bottom';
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
            {transitionOptions.length > 0 && !isBusy ? (
              <div className="w-36 text-left">
                <AppSelectContainer
                  ariaLabel={`${ADMIN_COPY.inquiries.actions.statusSelectAriaLabel}: ${inquiry.subject}`}
                  value={inquiry.status}
                  selectedLabelOverride={ADMIN_COPY.inquiries.actions.statusSelectLabel}
                  options={transitionOptions}
                  menuPlacement={menuPlacement}
                  onChange={(nextStatus) => {
                    onRequestStatusUpdate(inquiry, nextStatus);
                  }}
                />
              </div>
            ) : (
              <span className="border-hairline bg-canvas text-ink-subtle inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium">
                <Lock className="h-3 w-3" />
                {ADMIN_COPY.inquiries.actions.finalizedLabel}
              </span>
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
