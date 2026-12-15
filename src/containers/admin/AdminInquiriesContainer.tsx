import { type ReactElement, useCallback, useMemo, useState } from 'react';

import { extractApiErrorMessage, type ListAdminInquiriesParams } from '@/api/client';
import {
  type ContactInquirySummary,
  ContactInquirySummaryCategoryEnum,
  ContactInquirySummaryStatusEnum,
  ListAdminInquiriesCategoryEnum,
  ListAdminInquiriesLimitEnum,
  ListAdminInquiriesStatusEnum,
} from '@/api/sdk';
import {
  AdminInquiriesView,
  type PendingInquiryStatusAction,
} from '@/components/admin/AdminInquiriesView';
import { ADMIN_INQUIRIES_DEFAULT_LIMIT, type AdminInquiryStatusFilter } from '@/constants/admin';
import { SEARCH_DEBOUNCE_MS } from '@/constants/logs';
import { useUpdateAdminInquiryStatusMutation } from '@/hooks/useAdminMutations';
import { useAdminInquiriesQuery } from '@/hooks/useAdminQueries';
import { useDebouncedCallback } from '@/hooks/useDebounce';

const parseLimit = (value: string): ListAdminInquiriesLimitEnum => {
  if (value === String(ListAdminInquiriesLimitEnum.NUMBER_10)) {
    return ListAdminInquiriesLimitEnum.NUMBER_10;
  }
  if (value === String(ListAdminInquiriesLimitEnum.NUMBER_50)) {
    return ListAdminInquiriesLimitEnum.NUMBER_50;
  }
  return ListAdminInquiriesLimitEnum.NUMBER_20;
};

const toQueryStatus = (
  value: AdminInquiryStatusFilter,
): ListAdminInquiriesStatusEnum | undefined => {
  if (value === ContactInquirySummaryStatusEnum.Open) {
    return ListAdminInquiriesStatusEnum.Open;
  }
  if (value === ContactInquirySummaryStatusEnum.InReview) {
    return ListAdminInquiriesStatusEnum.InReview;
  }
  if (value === ContactInquirySummaryStatusEnum.Resolved) {
    return ListAdminInquiriesStatusEnum.Resolved;
  }
  return undefined;
};

const toQueryCategory = (value: string): ListAdminInquiriesCategoryEnum | undefined => {
  if (value === ContactInquirySummaryCategoryEnum.Discussion) {
    return ListAdminInquiriesCategoryEnum.Discussion;
  }
  if (value === ContactInquirySummaryCategoryEnum.BugReport) {
    return ListAdminInquiriesCategoryEnum.BugReport;
  }
  return undefined;
};

export function AdminInquiriesContainer(): ReactElement {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState<ListAdminInquiriesLimitEnum>(ADMIN_INQUIRIES_DEFAULT_LIMIT);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<AdminInquiryStatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedInquiry, setSelectedInquiry] = useState<ContactInquirySummary | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [pendingStatusAction, setPendingStatusAction] = useState<PendingInquiryStatusAction | null>(
    null,
  );

  const commitSearch = useDebouncedCallback((value: string) => {
    setDebouncedSearch(value);
    setPage(1);
  }, SEARCH_DEBOUNCE_MS);

  const queryParams = useMemo<ListAdminInquiriesParams>(
    () => ({
      page,
      limit,
      search: debouncedSearch.trim() || undefined,
      status: toQueryStatus(statusFilter),
      category: toQueryCategory(categoryFilter),
    }),
    [categoryFilter, debouncedSearch, limit, page, statusFilter],
  );

  const inquiriesQuery = useAdminInquiriesQuery(queryParams);
  const updateStatusMutation = useUpdateAdminInquiryStatusMutation();

  const hasActiveFilters =
    searchInput.trim().length > 0 || statusFilter !== 'all' || categoryFilter !== 'all';

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchInput(value);
      commitSearch(value);
    },
    [commitSearch],
  );

  const handleStatusFilterChange = useCallback((value: AdminInquiryStatusFilter) => {
    setStatusFilter(value);
    setPage(1);
  }, []);

  const handleCategoryFilterChange = useCallback((value: string) => {
    setCategoryFilter(value);
    setPage(1);
  }, []);

  const handleLimitChange = useCallback((value: string) => {
    setLimit(parseLimit(value));
    setPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setPage(1);
  }, []);

  const handleInspect = useCallback((inquiry: ContactInquirySummary) => {
    setSelectedInquiry(inquiry);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedInquiry(null);
  }, []);

  const handleRequestStatusUpdate = useCallback(
    (inquiry: ContactInquirySummary, nextStatus: ContactInquirySummaryStatusEnum) => {
      setPendingStatusAction({ inquiry, nextStatus });
    },
    [],
  );

  const handleConfirmStatusUpdate = useCallback(
    (action: PendingInquiryStatusAction) => {
      setUpdatingId(action.inquiry.id);
      updateStatusMutation.mutate(
        { inquiryId: action.inquiry.id, status: action.nextStatus },
        {
          onSuccess: (updated) => {
            setSelectedInquiry((previous) => (previous?.id === updated.id ? updated : previous));
          },
          onSettled: () => {
            setUpdatingId(null);
            setPendingStatusAction(null);
          },
        },
      );
    },
    [updateStatusMutation],
  );

  const handleCancelStatusUpdate = useCallback(() => {
    setPendingStatusAction(null);
  }, []);

  const handlePreviousPage = useCallback(() => {
    setPage((current) => Math.max(1, current - 1));
  }, []);

  const handleNextPage = useCallback(() => {
    setPage((current) => current + 1);
  }, []);

  const handleRetry = useCallback(() => {
    void inquiriesQuery.refetch();
  }, [inquiriesQuery]);

  const errorMessage = inquiriesQuery.isError ? extractApiErrorMessage(inquiriesQuery.error) : null;
  const totalPages = inquiriesQuery.data?.totalPages ?? 0;
  const currentPage = inquiriesQuery.data?.page ?? page;

  return (
    <AdminInquiriesView
      inquiries={inquiriesQuery.data?.items ?? []}
      total={inquiriesQuery.data?.total ?? 0}
      page={currentPage}
      hasMore={currentPage < totalPages}
      limitNumber={limit}
      limitString={String(limit)}
      searchInput={searchInput}
      statusFilter={statusFilter}
      categoryFilter={categoryFilter}
      hasActiveFilters={hasActiveFilters}
      isLoading={inquiriesQuery.isLoading}
      isFetching={inquiriesQuery.isFetching}
      errorMessage={errorMessage}
      isUpdatingId={updatingId}
      selectedInquiry={selectedInquiry}
      pendingStatusAction={pendingStatusAction}
      isConfirmSubmitting={updateStatusMutation.isPending}
      onSearchChange={handleSearchChange}
      onStatusFilterChange={handleStatusFilterChange}
      onCategoryFilterChange={handleCategoryFilterChange}
      onLimitChange={handleLimitChange}
      onResetFilters={handleResetFilters}
      onSelectPage={setPage}
      onPreviousPage={handlePreviousPage}
      onNextPage={handleNextPage}
      onRetry={handleRetry}
      onInspect={handleInspect}
      onCloseDetail={handleCloseDetail}
      onRequestStatusUpdate={handleRequestStatusUpdate}
      onConfirmStatusUpdate={handleConfirmStatusUpdate}
      onCancelStatusUpdate={handleCancelStatusUpdate}
    />
  );
}
