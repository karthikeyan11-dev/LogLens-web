import type { ReactElement } from 'react';

import type { ContactInquirySummary, ContactInquirySummaryStatusEnum } from '@/api/sdk';
import { AdminInquiriesFilterBar } from '@/components/admin/AdminInquiriesFilterBar';
import { AdminInquiriesTable } from '@/components/admin/AdminInquiriesTable';
import { AdminInquiryDetailModal } from '@/components/admin/AdminInquiryDetailModal';
import { OffsetPaginationBar } from '@/components/common/OffsetPaginationBar';
import type { AdminInquiryStatusFilter } from '@/constants/admin';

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
  readonly onUpdateStatus: (inquiryId: string, status: ContactInquirySummaryStatusEnum) => void;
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
  onUpdateStatus,
}: AdminInquiriesViewProps): ReactElement {
  return (
    <div className="space-y-4">
      <AdminInquiriesFilterBar
        searchInput={searchInput}
        statusFilter={statusFilter}
        categoryFilter={categoryFilter}
        limit={limitString}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={onSearchChange}
        onStatusFilterChange={onStatusFilterChange}
        onCategoryFilterChange={onCategoryFilterChange}
        onLimitChange={onLimitChange}
        onResetFilters={onResetFilters}
      />

      <AdminInquiriesTable
        inquiries={inquiries}
        isLoading={isLoading}
        errorMessage={errorMessage}
        onRetry={onRetry}
        isUpdatingId={isUpdatingId}
        onInspect={onInspect}
        onUpdateStatus={onUpdateStatus}
      />

      {!errorMessage ? (
        <OffsetPaginationBar
          itemCount={inquiries.length}
          page={page}
          limit={limitNumber}
          total={total}
          hasMore={hasMore}
          isFetching={isFetching}
          onSelectPage={onSelectPage}
          onPreviousPage={onPreviousPage}
          onNextPage={onNextPage}
        />
      ) : null}

      <AdminInquiryDetailModal
        inquiry={selectedInquiry}
        isUpdating={isUpdatingId !== null && selectedInquiry?.id === isUpdatingId}
        onClose={onCloseDetail}
        onUpdateStatus={onUpdateStatus}
      />
    </div>
  );
}
