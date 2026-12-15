import type { ReactElement, ReactNode } from 'react';

import type { AdminUserSummary } from '@/api/sdk';
import { AdminUsersFilterBar } from '@/components/admin/AdminUsersFilterBar';
import { AdminUsersTable } from '@/components/admin/AdminUsersTable';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { OffsetPaginationBar } from '@/components/common/OffsetPaginationBar';
import { ADMIN_COPY, type AdminUserStatusFilter } from '@/constants/admin';

export type PendingUserStatusAction = {
  readonly user: AdminUserSummary;
  readonly nextIsActive: boolean;
};

export type AdminUsersViewProps = {
  readonly users: readonly AdminUserSummary[];
  readonly currentUserId: string | undefined;
  readonly search: string;
  readonly statusFilter: AdminUserStatusFilter;
  readonly filtersSlot: ReactNode;
  readonly limitSlot: ReactNode;
  readonly page: number;
  readonly limit: number;
  readonly total: number;
  readonly hasMore: boolean;
  readonly isLoading: boolean;
  readonly isFetching: boolean;
  readonly errorMessage: string | null;
  readonly isUpdatingUserId: string | null;
  readonly pendingAction: PendingUserStatusAction | null;
  readonly isConfirmSubmitting: boolean;
  readonly onSearchChange: (value: string) => void;
  readonly onStatusFilterChange: (value: AdminUserStatusFilter) => void;
  readonly onResetFilters: () => void;
  readonly onSelectPage: (page: number) => void;
  readonly onPreviousPage: () => void;
  readonly onNextPage: () => void;
  readonly onRetry: () => void;
  readonly onRequestStatusToggle: (user: AdminUserSummary) => void;
  readonly onConfirmStatusToggle: (action: PendingUserStatusAction) => void;
  readonly onCancelStatusToggle: () => void;
};

export function AdminUsersView({
  users,
  currentUserId,
  search,
  statusFilter,
  filtersSlot,
  limitSlot,
  page,
  limit,
  total,
  hasMore,
  isLoading,
  isFetching,
  errorMessage,
  isUpdatingUserId,
  pendingAction,
  isConfirmSubmitting,
  onSearchChange,
  onStatusFilterChange,
  onResetFilters,
  onSelectPage,
  onPreviousPage,
  onNextPage,
  onRetry,
  onRequestStatusToggle,
  onConfirmStatusToggle,
  onCancelStatusToggle,
}: AdminUsersViewProps): ReactElement {
  return (
    <>
      <section className="bg-surface border-hairline flex flex-1 flex-col rounded-xl border">
        <AdminUsersFilterBar
          search={search}
          statusFilter={statusFilter}
          filtersSlot={filtersSlot}
          onSearchChange={onSearchChange}
          onStatusFilterChange={onStatusFilterChange}
          onResetFilters={onResetFilters}
        />

        <AdminUsersTable
          users={users}
          currentUserId={currentUserId}
          isLoading={isLoading}
          errorMessage={errorMessage}
          isUpdatingUserId={isUpdatingUserId}
          onRetry={onRetry}
          onRequestStatusToggle={onRequestStatusToggle}
        />

        <OffsetPaginationBar
          itemCount={users.length}
          page={page}
          limit={limit}
          total={total}
          hasMore={hasMore}
          isFetching={isFetching}
          limitSlot={limitSlot}
          onSelectPage={onSelectPage}
          onPreviousPage={onPreviousPage}
          onNextPage={onNextPage}
        />
      </section>

      {pendingAction ? (
        <ConfirmDialog
          title={
            pendingAction.nextIsActive
              ? ADMIN_COPY.users.confirmDialog.activateTitle
              : ADMIN_COPY.users.confirmDialog.deactivateTitle
          }
          message={`${
            pendingAction.nextIsActive
              ? ADMIN_COPY.users.confirmDialog.activateMessagePrefix
              : ADMIN_COPY.users.confirmDialog.deactivateMessagePrefix
          } ${pendingAction.user.name} (${pendingAction.user.email})?`}
          confirmLabel={
            pendingAction.nextIsActive
              ? ADMIN_COPY.users.confirmDialog.activateConfirm
              : ADMIN_COPY.users.confirmDialog.deactivateConfirm
          }
          cancelLabel={ADMIN_COPY.users.confirmDialog.cancelLabel}
          isSubmitting={isConfirmSubmitting}
          onConfirm={() => {
            onConfirmStatusToggle(pendingAction);
          }}
          onCancel={onCancelStatusToggle}
        />
      ) : null}
    </>
  );
}
