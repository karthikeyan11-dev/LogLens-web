import { type ReactElement, useCallback, useMemo, useState } from 'react';

import { extractApiErrorMessage } from '@/api/client';
import {
  type AdminUserSummary,
  ListAdminUsersLimitEnum,
  type ListAdminUsersRoleEnum,
  ListAdminUsersSortByEnum,
  ListAdminUsersSortOrderEnum,
} from '@/api/sdk';
import { AdminUsersView, type PendingUserStatusAction } from '@/components/admin/AdminUsersView';
import {
  ADMIN_COPY,
  ADMIN_USERS_DEFAULT_LIMIT,
  ADMIN_USERS_LIMIT_OPTIONS,
  ADMIN_USERS_ROLE_OPTIONS,
  ADMIN_USERS_SORT_BY_OPTIONS,
  ADMIN_USERS_SORT_ORDER_OPTIONS,
  type AdminUserStatusFilter,
} from '@/constants/admin';
import { SEARCH_DEBOUNCE_MS } from '@/constants/logs';
import { AppSelectContainer } from '@/containers/common/AppSelectContainer';
import { useUpdateAdminUserStatusMutation } from '@/hooks/useAdminMutations';
import { useAdminUsersQuery } from '@/hooks/useAdminQueries';
import { useAuth } from '@/hooks/useAuth';
import { useDebouncedCallback } from '@/hooks/useDebounce';

const parseAdminUsersLimit = (raw: string): ListAdminUsersLimitEnum => {
  if (raw === String(ListAdminUsersLimitEnum.NUMBER_10)) {
    return ListAdminUsersLimitEnum.NUMBER_10;
  }
  if (raw === String(ListAdminUsersLimitEnum.NUMBER_50)) {
    return ListAdminUsersLimitEnum.NUMBER_50;
  }
  return ListAdminUsersLimitEnum.NUMBER_20;
};

export function AdminUsersContainer(): ReactElement {
  const { user: currentUser } = useAuth();
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<AdminUserStatusFilter>('all');
  const [roleFilter, setRoleFilter] = useState<ListAdminUsersRoleEnum | 'all'>('all');
  const [sortBy, setSortBy] = useState<ListAdminUsersSortByEnum>(
    ListAdminUsersSortByEnum.CreatedAt,
  );
  const [sortOrder, setSortOrder] = useState<ListAdminUsersSortOrderEnum>(
    ListAdminUsersSortOrderEnum.Desc,
  );
  const [limit, setLimit] = useState<ListAdminUsersLimitEnum>(ADMIN_USERS_DEFAULT_LIMIT);
  const [page, setPage] = useState(1);
  const [pendingAction, setPendingAction] = useState<PendingUserStatusAction | null>(null);

  const applyDebouncedSearch = useDebouncedCallback((value: string) => {
    setDebouncedSearch(value);
    setPage(1);
  }, SEARCH_DEBOUNCE_MS);
  const trimmedSearch = debouncedSearch.trim();

  const isActiveParam = useMemo(() => {
    if (statusFilter === 'active') {
      return true;
    }
    if (statusFilter === 'inactive') {
      return false;
    }
    return undefined;
  }, [statusFilter]);

  const usersQuery = useAdminUsersQuery({
    page,
    limit,
    search: trimmedSearch.length > 0 ? trimmedSearch : undefined,
    role: roleFilter === 'all' ? undefined : roleFilter,
    isActive: isActiveParam,
    sortBy,
    sortOrder,
  });

  const updateStatusMutation = useUpdateAdminUserStatusMutation();

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchInput(value);
      applyDebouncedSearch(value);
    },
    [applyDebouncedSearch],
  );

  const handleStatusFilterChange = useCallback((nextStatus: AdminUserStatusFilter) => {
    setStatusFilter(nextStatus);
    setPage(1);
  }, []);

  const handleRoleChange = useCallback((nextRole: string) => {
    setRoleFilter(nextRole === 'all' ? 'all' : (nextRole as ListAdminUsersRoleEnum));
    setPage(1);
  }, []);

  const handleSortByChange = useCallback((nextSortBy: string) => {
    setSortBy(nextSortBy as ListAdminUsersSortByEnum);
    setPage(1);
  }, []);

  const handleSortOrderChange = useCallback((nextSortOrder: string) => {
    setSortOrder(nextSortOrder as ListAdminUsersSortOrderEnum);
    setPage(1);
  }, []);

  const handleLimitChange = useCallback((nextLimit: string) => {
    setLimit(parseAdminUsersLimit(nextLimit));
    setPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('all');
    setRoleFilter('all');
    setSortBy(ListAdminUsersSortByEnum.CreatedAt);
    setSortOrder(ListAdminUsersSortOrderEnum.Desc);
    setLimit(ADMIN_USERS_DEFAULT_LIMIT);
    setPage(1);
  }, []);

  const handleRequestStatusToggle = useCallback((targetUser: AdminUserSummary) => {
    setPendingAction({
      user: targetUser,
      nextIsActive: !targetUser.isActive,
    });
  }, []);

  const handleCancelStatusToggle = useCallback(() => {
    setPendingAction(null);
  }, []);

  const handleConfirmStatusToggle = useCallback(
    (action: PendingUserStatusAction) => {
      updateStatusMutation.mutate(
        { userId: action.user.id, isActive: action.nextIsActive },
        {
          onSettled: () => {
            setPendingAction(null);
          },
        },
      );
    },
    [updateStatusMutation],
  );

  const handleRetry = useCallback(() => {
    void usersQuery.refetch();
  }, [usersQuery]);

  const handleSelectPage = useCallback((nextPage: number) => {
    setPage(nextPage);
  }, []);

  const handlePreviousPage = useCallback(() => {
    setPage((prev) => Math.max(1, prev - 1));
  }, []);

  const handleNextPage = useCallback(() => {
    setPage((prev) => prev + 1);
  }, []);

  const filtersSlot = (
    <>
      <AppSelectContainer
        ariaLabel={ADMIN_COPY.users.roleFilterAriaLabel}
        value={roleFilter}
        options={ADMIN_USERS_ROLE_OPTIONS}
        onChange={handleRoleChange}
      />
      <AppSelectContainer
        ariaLabel={ADMIN_COPY.users.sortByAriaLabel}
        value={sortBy}
        options={ADMIN_USERS_SORT_BY_OPTIONS}
        onChange={handleSortByChange}
      />
      <AppSelectContainer
        ariaLabel={ADMIN_COPY.users.sortOrderAriaLabel}
        value={sortOrder}
        options={ADMIN_USERS_SORT_ORDER_OPTIONS}
        onChange={handleSortOrderChange}
      />
    </>
  );

  const limitSlot = (
    <AppSelectContainer
      ariaLabel={ADMIN_COPY.users.limitAriaLabel}
      value={String(limit)}
      options={ADMIN_USERS_LIMIT_OPTIONS}
      onChange={handleLimitChange}
    />
  );

  const updatingUserId = updateStatusMutation.isPending
    ? updateStatusMutation.variables.userId
    : null;

  return (
    <AdminUsersView
      users={usersQuery.data?.items ?? []}
      currentUserId={currentUser?.id}
      search={searchInput}
      statusFilter={statusFilter}
      filtersSlot={filtersSlot}
      limitSlot={limitSlot}
      page={usersQuery.data?.page ?? page}
      limit={usersQuery.data?.limit ?? limit}
      total={usersQuery.data?.total ?? 0}
      hasMore={usersQuery.data?.hasMore ?? false}
      isLoading={usersQuery.isLoading}
      isFetching={usersQuery.isFetching}
      errorMessage={usersQuery.isError ? extractApiErrorMessage(usersQuery.error) : null}
      isUpdatingUserId={updatingUserId}
      pendingAction={pendingAction}
      isConfirmSubmitting={updateStatusMutation.isPending}
      onSearchChange={handleSearchChange}
      onStatusFilterChange={handleStatusFilterChange}
      onResetFilters={handleResetFilters}
      onSelectPage={handleSelectPage}
      onPreviousPage={handlePreviousPage}
      onNextPage={handleNextPage}
      onRetry={handleRetry}
      onRequestStatusToggle={handleRequestStatusToggle}
      onConfirmStatusToggle={handleConfirmStatusToggle}
      onCancelStatusToggle={handleCancelStatusToggle}
    />
  );
}
