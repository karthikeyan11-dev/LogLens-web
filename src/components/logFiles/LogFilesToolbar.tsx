import { Search } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';

import { LOG_FILES_COPY } from '@/constants/logs';

export type LogFilesToolbarProps = {
  readonly search: string;
  readonly onSearchChange: (value: string) => void;
  readonly filtersSlot: ReactNode;
};

export function LogFilesToolbar({
  search,
  onSearchChange,
  filtersSlot,
}: LogFilesToolbarProps): ReactElement {
  return (
    <div className="border-hairline flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="relative flex-1 lg:max-w-sm">
        <Search className="text-ink-subtle pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(event) => {
            onSearchChange(event.target.value);
          }}
          placeholder={LOG_FILES_COPY.searchPlaceholder}
          className="border-hairline bg-surface-elevated text-ink placeholder:text-ink-subtle focus:border-brand h-9 w-full rounded-lg border pr-3 pl-9 text-xs outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">{filtersSlot}</div>
    </div>
  );
}
