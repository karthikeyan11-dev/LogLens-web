import { Check, ChevronDown, Search } from 'lucide-react';
import type { ReactElement, RefObject } from 'react';

import { InfiniteScrollList } from '@/components/common/InfiniteScrollList';

export type SelectOption<T extends string = string> = {
  readonly value: T;
  readonly label: string;
};

export type AppSelectViewProps<T extends string = string> = {
  readonly containerRef: RefObject<HTMLDivElement | null>;
  readonly value: T;
  readonly options: readonly SelectOption<T>[];
  readonly selectedLabel: string;
  readonly isOpen: boolean;
  readonly ariaLabel?: string | undefined;
  readonly menuPlacement?: 'top' | 'bottom' | undefined;
  readonly menuAlign?: 'left' | 'right' | undefined;
  readonly searchable?: boolean | undefined;
  readonly searchValue?: string | undefined;
  readonly searchPlaceholder?: string | undefined;
  readonly emptySearchLabel?: string | undefined;
  readonly hasMore?: boolean | undefined;
  readonly isLoadingMore?: boolean | undefined;
  readonly loadingMoreLabel?: string | undefined;
  readonly onToggle: () => void;
  readonly onSelect: (value: T) => void;
  readonly onSearchChange?: ((value: string) => void) | undefined;
  readonly onLoadMore?: (() => void) | undefined;
};

export function AppSelectView<T extends string = string>({
  containerRef,
  value,
  options,
  selectedLabel,
  isOpen,
  ariaLabel,
  menuPlacement = 'bottom',
  menuAlign = 'right',
  searchable = false,
  searchValue = '',
  searchPlaceholder = '',
  emptySearchLabel = '',
  hasMore = false,
  isLoadingMore = false,
  loadingMoreLabel = '',
  onToggle,
  onSelect,
  onSearchChange,
  onLoadMore,
}: AppSelectViewProps<T>): ReactElement {
  const optionButtons =
    options.length > 0 ? (
      options.map((option) => {
        const isSelected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="option"
            aria-selected={isSelected}
            onClick={() => {
              onSelect(option.value);
            }}
            className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs ${
              isSelected
                ? 'bg-surface-elevated text-ink font-semibold'
                : 'text-ink-muted hover:bg-surface-elevated/60 hover:text-ink'
            }`}
          >
            <span className="truncate">{option.label}</span>
            {isSelected ? <Check className="text-brand h-3.5 w-3.5 shrink-0" /> : null}
          </button>
        );
      })
    ) : emptySearchLabel ? (
      <p className="text-ink-subtle px-3 py-2 text-center text-xs">{emptySearchLabel}</p>
    ) : null;

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        onClick={onToggle}
        className="border-hairline bg-surface-elevated text-ink hover:border-ink-subtle focus:border-brand inline-flex h-9 cursor-pointer items-center justify-between gap-3 rounded-lg border px-3.5 text-xs font-medium outline-none"
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown className="text-ink-subtle h-3.5 w-3.5 shrink-0" />
      </button>

      {isOpen ? (
        <div
          role="listbox"
          className={`border-hairline bg-surface absolute z-40 min-w-52 max-w-[calc(100vw-2rem)] rounded-xl border p-1.5 shadow-xl ${
            menuAlign === 'left' ? 'left-0' : 'left-0 sm:right-0 sm:left-auto'
          } ${menuPlacement === 'top' ? 'bottom-full mb-1.5' : 'mt-1.5'}`}
        >
          {searchable && onSearchChange ? (
            <div className="border-hairline relative mb-1.5 border-b pb-1.5">
              <Search className="text-ink-subtle pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5" />
              <input
                type="search"
                value={searchValue}
                onChange={(event) => {
                  onSearchChange(event.target.value);
                }}
                placeholder={searchPlaceholder}
                className="border-hairline bg-surface-elevated text-ink placeholder:text-ink-subtle focus:border-brand h-8 w-full rounded-lg border pr-2.5 pl-8 text-xs outline-none"
              />
            </div>
          ) : null}

          {onLoadMore ? (
            <InfiniteScrollList
              hasMore={hasMore}
              isLoadingMore={isLoadingMore}
              loadingLabel={loadingMoreLabel}
              onLoadMore={onLoadMore}
            >
              {optionButtons}
            </InfiniteScrollList>
          ) : (
            <div className="max-h-64 overflow-y-auto">{optionButtons}</div>
          )}
        </div>
      ) : null}
    </div>
  );
}
