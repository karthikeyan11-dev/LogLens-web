import { RotateCcw, Search } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';

import { AdminStatusToggle } from '@/components/admin/AdminStatusToggle';
import { AppButton } from '@/components/common/AppButton';
import { InfoTooltip } from '@/components/common/InfoTooltip';
import { ADMIN_COPY, type AdminUserStatusFilter } from '@/constants/admin';

export type AdminUsersFilterBarProps = {
  readonly search: string;
  readonly statusFilter: AdminUserStatusFilter;
  readonly filtersSlot: ReactNode;
  readonly onSearchChange: (value: string) => void;
  readonly onStatusFilterChange: (value: AdminUserStatusFilter) => void;
  readonly onResetFilters: () => void;
};

export function AdminUsersFilterBar({
  search,
  statusFilter,
  filtersSlot,
  onSearchChange,
  onStatusFilterChange,
  onResetFilters,
}: AdminUsersFilterBarProps): ReactElement {
  return (
    <div className="border-hairline flex flex-col gap-3 border-b p-4 xl:flex-row xl:items-center xl:justify-between">
      <div className="relative w-full xl:max-w-72">
        <Search className="text-ink-subtle pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(event) => {
            onSearchChange(event.target.value);
          }}
          placeholder={ADMIN_COPY.users.searchPlaceholder}
          className="border-hairline bg-surface-elevated text-ink placeholder:text-ink-subtle focus:border-brand h-9 w-full rounded-lg border pr-9 pl-9 text-xs outline-none"
        />
        <div className="absolute top-1/2 right-2.5 -translate-y-1/2">
          <InfoTooltip
            ariaLabel={ADMIN_COPY.users.searchPlaceholder}
            content={ADMIN_COPY.users.searchTooltip}
            align="left"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <AdminStatusToggle value={statusFilter} onChange={onStatusFilterChange} />

        {filtersSlot}

        <AppButton
          variant="surface"
          size="sm"
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          onClick={onResetFilters}
        >
          {ADMIN_COPY.users.resetFiltersLabel}
        </AppButton>
      </div>
    </div>
  );
}
