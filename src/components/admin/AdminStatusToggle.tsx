import type { ReactElement } from 'react';

import {
  ADMIN_COPY,
  ADMIN_USERS_STATUS_OPTIONS,
  type AdminUserStatusFilter,
} from '@/constants/admin';

export type AdminStatusToggleProps = {
  readonly value: AdminUserStatusFilter;
  readonly onChange: (value: AdminUserStatusFilter) => void;
};

export function AdminStatusToggle({ value, onChange }: AdminStatusToggleProps): ReactElement {
  return (
    <div
      role="group"
      aria-label={ADMIN_COPY.users.statusToggleAriaLabel}
      className="bg-canvas border-hairline inline-flex flex-wrap items-center rounded-lg border p-0.5"
    >
      {ADMIN_USERS_STATUS_OPTIONS.map((option) => {
        const isSelected = value === option.value;
        const dotClass =
          option.value === 'active'
            ? 'bg-badge-success'
            : option.value === 'inactive'
              ? 'bg-badge-danger'
              : 'bg-brand';

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => {
              onChange(option.value);
            }}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              isSelected
                ? 'bg-surface-elevated text-ink border-hairline border shadow-xs'
                : 'text-ink-muted hover:text-ink border border-transparent'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
