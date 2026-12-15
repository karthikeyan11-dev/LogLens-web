import type { ReactElement } from 'react';

import { type ContactInquirySummary, ContactInquirySummaryStatusEnum } from '@/api/sdk';
import { AdminInquiriesFilterBar } from '@/components/admin/AdminInquiriesFilterBar';
import { AdminInquiriesTable } from '@/components/admin/AdminInquiriesTable';
import { AdminInquiryDetailModal } from '@/components/admin/AdminInquiryDetailModal';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { OffsetPaginationBar } from '@/components/common/OffsetPaginationBar';
import {
  ADMIN_COPY,
  ADMIN_INQUIRIES_LIMIT_OPTIONS,
  type AdminInquiryStatusFilter,
} from '@/constants/admin';
import { AppSelectContainer } from '@/containers/common/AppSelectContainer';

export type PendingInquiryStatusAction = {
  readonly inquiry: ContactInquirySummary;
  readonly nextStatus: ContactInquirySummaryStatusEnum;
};

export type AdminInquiriesViewProps = {
  readonly inquiries: readonly ContactInquirySummary[];
  readonly total: number;
  readonly page: number;
  readonly hasMore: boolean;
  readonly limitNumber: number;
  readonly limitString: string;
  readonly searchInput: string;
  readonly statusFilter: AdminInquiryStatusFilter;
  readonly categoryFilter: string;
  readonly hasActiveFilters: boolean;
  readonly isLoading: boolean;
  readonly isFetching: boolean;
  readonly errorMessage: string | null;
  readonly isUpdatingId: string | null;
  readonly selectedInquiry: ContactInquirySummary | null;
  readonly pendingStatusAction: PendingInquiryStatusAction | null;
  readonly isConfirmSubmitting: boolean;
  readonly onSearchChange: (value: string) => void;
  readonly onStatusFilterChange: (value: AdminInquiryStatusFilter) => void;
  readonly onCategoryFilterChange: (value: string) => void;
  readonly onLimitChange: (value: string) => void;
  readonly onResetFilters: () => void;
  readonly onSelectPage: (nextPage: number) => void;
  readonly onPreviousPage: () => void;
  readonly onNextPage: () => void;
  readonly onRetry: () => void;
  readonly onInspect: (inquiry: ContactInquirySummary) => void;
  readonly onCloseDetail: () => void;
  readonly onRequestStatusUpdate: (
    inquiry: ContactInquirySummary,
    status: ContactInquirySummaryStatusEnum,
  ) => void;
  readonly onConfirmStatusUpdate: (action: PendingInquiryStatusAction) => void;
  readonly onCancelStatusUpdate: () => void;
};

export function AdminInquiriesView({
  inquiries,
  total,
  page,
  hasMore,
  limitNumber,
  limitString,
  searchInput,
  statusFilter,
  categoryFilter,
  hasActiveFilters,
  isLoading,
  isFetching,
  errorMessage,
  isUpdatingId,
  selectedInquiry,
  pendingStatusAction,
  isConfirmSubmitting,
  onSearchChange,
  onStatusFilterChange,
  onCategoryFilterChange,
  onLimitChange,
  onResetFilters,
  onSelectPage,
  onPreviousPage,
  onNextPage,
  onRetry,
  onInspect,
  onCloseDetail,
  onRequestStatusUpdate,
  onConfirmStatusUpdate,
  onCancelStatusUpdate,
}: AdminInquiriesViewProps): ReactElement {
  const isResolving = pendingStatusAction?.nextStatus === ContactInquirySummaryStatusEnum.Resolved;

  const limitSlot = (
    <div className="w-28">
      <AppSelectContainer
        ariaLabel={ADMIN_COPY.inquiries.limitAriaLabel}
        value={limitString}
        options={ADMIN_INQUIRIES_LIMIT_OPTIONS}
        menuPlacement="top"
        menuAlign="left"
        onChange={onLimitChange}
      />
    </div>
  );

  return (
    <>
      <section className="bg-surface border-hairline flex flex-1 flex-col rounded-xl border">
        <AdminInquiriesFilterBar
          searchInput={searchInput}
          statusFilter={statusFilter}
          categoryFilter={categoryFilter}
          hasActiveFilters={hasActiveFilters}
          onSearchChange={onSearchChange}
          onStatusFilterChange={onStatusFilterChange}
          onCategoryFilterChange={onCategoryFilterChange}
          onResetFilters={onResetFilters}
        />

        <AdminInquiriesTable
          inquiries={inquiries}
          isLoading={isLoading}
          errorMessage={errorMessage}
          onRetry={onRetry}
          isUpdatingId={isUpdatingId}
          onInspect={onInspect}
          onRequestStatusUpdate={onRequestStatusUpdate}
        />

        {!errorMessage ? (
          <OffsetPaginationBar
            itemCount={inquiries.length}
            page={page}
            limit={limitNumber}
            total={total}
            hasMore={hasMore}
            isFetching={isFetching}
            entityLabel={ADMIN_COPY.inquiries.pagination.inquiriesSuffix}
            limitSlot={limitSlot}
            onSelectPage={onSelectPage}
            onPreviousPage={onPreviousPage}
            onNextPage={onNextPage}
          />
        ) : null}
      </section>

      <AdminInquiryDetailModal
        inquiry={selectedInquiry}
        isUpdating={isUpdatingId !== null && selectedInquiry?.id === isUpdatingId}
        onClose={onCloseDetail}
        onRequestStatusUpdate={onRequestStatusUpdate}
      />

      {pendingStatusAction ? (
        <ConfirmDialog
          title={
            isResolving
              ? ADMIN_COPY.inquiries.confirmDialog.resolvedTitle
              : ADMIN_COPY.inquiries.confirmDialog.inReviewTitle
          }
          message={`${
            isResolving
              ? ADMIN_COPY.inquiries.confirmDialog.resolvedMessagePrefix
              : ADMIN_COPY.inquiries.confirmDialog.inReviewMessagePrefix
          } "${pendingStatusAction.inquiry.subject}" ${
            isResolving
              ? ADMIN_COPY.inquiries.confirmDialog.resolvedMessageSuffix
              : ADMIN_COPY.inquiries.confirmDialog.inReviewMessageSuffix
          }`}
          confirmLabel={
            isResolving
              ? ADMIN_COPY.inquiries.confirmDialog.resolvedConfirm
              : ADMIN_COPY.inquiries.confirmDialog.inReviewConfirm
          }
          cancelLabel={ADMIN_COPY.inquiries.confirmDialog.cancelLabel}
          isSubmitting={isConfirmSubmitting}
          onConfirm={() => {
            onConfirmStatusUpdate(pendingStatusAction);
          }}
          onCancel={onCancelStatusUpdate}
        />
      ) : null}
    </>
  );
}
