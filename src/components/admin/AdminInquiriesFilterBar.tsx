import { RotateCcw, Search } from 'lucide-react';
import type { ReactElement } from 'react';

import { AppButton } from '@/components/common/AppButton';
import { InfoTooltip } from '@/components/common/InfoTooltip';
import {
  ADMIN_COPY,
  ADMIN_INQUIRIES_CATEGORY_OPTIONS,
  ADMIN_INQUIRIES_LIMIT_OPTIONS,
  ADMIN_INQUIRIES_STATUS_OPTIONS,
  type AdminInquiryStatusFilter,
} from '@/constants/admin';
import { AppSelectContainer } from '@/containers/common/AppSelectContainer';

export type AdminInquiriesFilterBarProps = {
  readonly searchInput: string;
  readonly statusFilter: AdminInquiryStatusFilter;
  readonly categoryFilter: string;
  readonly limit: string;
  readonly hasActiveFilters: boolean;
  readonly onSearchChange: (value: string) => void;
  readonly onStatusFilterChange: (value: AdminInquiryStatusFilter) => void;
  readonly onCategoryFilterChange: (value: string) => void;
  readonly onLimitChange: (value: string) => void;
  readonly onResetFilters: () => void;
};

export function AdminInquiriesFilterBar({
  searchInput,
  statusFilter,
  categoryFilter,
  limit,
  hasActiveFilters,
  onSearchChange,
  onStatusFilterChange,
  onCategoryFilterChange,
  onLimitChange,
  onResetFilters,
}: AdminInquiriesFilterBarProps): ReactElement {
  return (
    <div className="bg-surface border-hairline flex flex-col gap-3 rounded-xl border p-3.5 sm:p-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="relative w-full xl:max-w-sm">
          <Search className="text-ink-subtle pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <input
            type="text"
            value={searchInput}
            onChange={(event) => {
              onSearchChange(event.target.value);
            }}
            placeholder={ADMIN_COPY.inquiries.searchPlaceholder}
            aria-label={ADMIN_COPY.inquiries.searchAriaLabel}
            className="bg-canvas border-hairline text-ink placeholder:text-ink-subtle focus:border-brand h-9 w-full rounded-lg border pr-9 pl-9 text-xs transition-colors focus:outline-none"
          />
          <div className="absolute top-1/2 right-2.5 -translate-y-1/2">
            <InfoTooltip
              content={ADMIN_COPY.inquiries.searchTooltip}
              ariaLabel={ADMIN_COPY.inquiries.searchTooltipAriaLabel}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label={ADMIN_COPY.inquiries.statusToggleAriaLabel}
            className="bg-canvas border-hairline inline-flex flex-wrap items-center rounded-lg border p-0.5"
          >
            {ADMIN_INQUIRIES_STATUS_OPTIONS.map((option) => {
              const isSelected = statusFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    onStatusFilterChange(option.value);
                  }}
                  className={`inline-flex cursor-pointer items-center rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-surface-elevated text-ink border-hairline border shadow-xs'
                      : 'text-ink-muted hover:text-ink border border-transparent'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="w-full sm:w-36">
            <AppSelectContainer
              ariaLabel={ADMIN_COPY.inquiries.categoryAriaLabel}
              value={categoryFilter}
              options={ADMIN_INQUIRIES_CATEGORY_OPTIONS}
              onChange={onCategoryFilterChange}
            />
          </div>

          <div className="w-full sm:w-32">
            <AppSelectContainer
              ariaLabel={ADMIN_COPY.inquiries.limitAriaLabel}
              value={limit}
              options={ADMIN_INQUIRIES_LIMIT_OPTIONS}
              onChange={onLimitChange}
            />
          </div>

          {hasActiveFilters ? (
            <AppButton
              variant="surface"
              size="sm"
              onClick={onResetFilters}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            >
              {ADMIN_COPY.inquiries.resetFiltersLabel}
            </AppButton>
          ) : null}
        </div>
      </div>
    </div>
  );
}
