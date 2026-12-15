import { Shield, UserCheck, UserX } from 'lucide-react';
import type { ReactElement } from 'react';

import { type AdminUserSummary, AdminUserSummaryRoleEnum } from '@/api/sdk';
import { AdminBadge } from '@/components/admin/AdminBadge';
import { AppButton } from '@/components/common/AppButton';
import { DataTable, type DataTableColumn } from '@/components/common/DataTable';
import { ADMIN_COPY } from '@/constants/admin';
import { formatDateTime } from '@/utils/formatters';

export type AdminUsersTableProps = {
  readonly users: readonly AdminUserSummary[];
  readonly currentUserId: string | undefined;
  readonly isLoading: boolean;
  readonly errorMessage: string | null;
  readonly isUpdatingUserId: string | null;
  readonly onRetry: () => void;
  readonly onRequestStatusToggle: (user: AdminUserSummary) => void;
};

export function AdminUsersTable({
  users,
  currentUserId,
  isLoading,
  errorMessage,
  isUpdatingUserId,
  onRetry,
  onRequestStatusToggle,
}: AdminUsersTableProps): ReactElement {
  const columns: readonly DataTableColumn<AdminUserSummary>[] = [
    {
      key: 'user',
      header: ADMIN_COPY.users.columns.user,
      render: (row) => (
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-ink truncate font-semibold">{row.name}</span>
            {row.id === currentUserId ? (
              <span className="border-hairline bg-surface-elevated text-ink-subtle rounded border px-1.5 py-0.5 text-[10px] font-semibold">
                {ADMIN_COPY.users.actions.selfTag}
              </span>
            ) : null}
          </div>
          <p className="text-ink-subtle mt-0.5 truncate text-[11px]">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: ADMIN_COPY.users.columns.role,
      render: (row) => (
        <AdminBadge
          label={
            row.role === AdminUserSummaryRoleEnum.SuperAdmin
              ? ADMIN_COPY.users.roles.superAdmin
              : ADMIN_COPY.users.roles.user
          }
          tone={row.role === AdminUserSummaryRoleEnum.SuperAdmin ? 'brand' : 'neutral'}
        />
      ),
    },
    {
      key: 'status',
      header: ADMIN_COPY.users.columns.status,
      render: (row) => (
        <AdminBadge
          label={
            row.isActive ? ADMIN_COPY.users.statuses.active : ADMIN_COPY.users.statuses.inactive
          }
          tone={row.isActive ? 'success' : 'danger'}
          showDot
        />
      ),
    },
    {
      key: 'lastLoginAt',
      header: ADMIN_COPY.users.columns.lastLogin,
      cellClassName: 'text-ink-muted whitespace-nowrap tabular-nums',
      render: (row) => formatDateTime(row.lastLoginAt),
    },
    {
      key: 'createdAt',
      header: ADMIN_COPY.users.columns.createdAt,
      cellClassName: 'text-ink-muted whitespace-nowrap tabular-nums',
      render: (row) => formatDateTime(row.createdAt),
    },
    {
      key: 'action',
      header: ADMIN_COPY.users.columns.action,
      align: 'right',
      render: (row) => {
        const isProtected =
          row.role === AdminUserSummaryRoleEnum.SuperAdmin || row.id === currentUserId;
        if (isProtected) {
          return (
            <span className="text-ink-subtle inline-flex items-center gap-1 text-[11px] font-medium">
              <Shield className="h-3.5 w-3.5" />
              <span>{ADMIN_COPY.users.actions.protected}</span>
            </span>
          );
        }

        const isRowUpdating = isUpdatingUserId === row.id;
        return row.isActive ? (
          <AppButton
            variant="danger"
            size="sm"
            leftIcon={<UserX className="h-3.5 w-3.5" />}
            disabled={isRowUpdating}
            onClick={() => {
              onRequestStatusToggle(row);
            }}
          >
            {ADMIN_COPY.users.actions.deactivate}
          </AppButton>
        ) : (
          <AppButton
            variant="surface"
            size="sm"
            leftIcon={<UserCheck className="h-3.5 w-3.5" />}
            disabled={isRowUpdating}
            onClick={() => {
              onRequestStatusToggle(row);
            }}
          >
            {ADMIN_COPY.users.actions.activate}
          </AppButton>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={users}
      getRowKey={(row) => row.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle={ADMIN_COPY.users.emptyTitle}
      emptyDescription={ADMIN_COPY.users.emptyDescription}
      minWidthClassName="min-w-[860px]"
    />
  );
}
