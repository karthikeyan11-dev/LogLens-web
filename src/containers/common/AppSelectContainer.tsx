import { type ReactElement, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { AppSelectView, type SelectOption } from '@/components/common/AppSelectView';

export type AppSelectContainerProps<T extends string = string> = {
  readonly value: T;
  readonly options: readonly SelectOption<T>[];
  readonly ariaLabel?: string | undefined;
  readonly menuPlacement?: 'top' | 'bottom' | undefined;
  readonly menuAlign?: 'left' | 'right' | undefined;
  readonly selectedLabelOverride?: string | undefined;
  readonly searchable?: boolean | undefined;
  readonly searchValue?: string | undefined;
  readonly searchPlaceholder?: string | undefined;
  readonly emptySearchLabel?: string | undefined;
  readonly hasMore?: boolean | undefined;
  readonly isLoadingMore?: boolean | undefined;
  readonly loadingMoreLabel?: string | undefined;
  readonly onChange: (value: T) => void;
  readonly onSearchChange?: ((value: string) => void) | undefined;
  readonly onLoadMore?: (() => void) | undefined;
};

export function AppSelectContainer<T extends string = string>({
  value,
  options,
  ariaLabel,
  menuPlacement = 'bottom',
  menuAlign = 'right',
  selectedLabelOverride,
  searchable = false,
  searchValue,
  searchPlaceholder,
  emptySearchLabel,
  hasMore,
  isLoadingMore,
  loadingMoreLabel,
  onChange,
  onSearchChange,
  onLoadMore,
}: AppSelectContainerProps<T>): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const selectedLabel = useMemo(
    () => selectedLabelOverride ?? options.find((opt) => opt.value === value)?.label ?? '',
    [options, selectedLabelOverride, value],
  );

  const handleToggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const handleSelect = useCallback(
    (nextValue: T) => {
      onChange(nextValue);
      setIsOpen(false);
    },
    [onChange],
  );

  return (
    <AppSelectView
      containerRef={containerRef}
      value={value}
      options={options}
      selectedLabel={selectedLabel}
      isOpen={isOpen}
      ariaLabel={ariaLabel}
      menuPlacement={menuPlacement}
      menuAlign={menuAlign}
      searchable={searchable}
      searchValue={searchValue}
      searchPlaceholder={searchPlaceholder}
      emptySearchLabel={emptySearchLabel}
      hasMore={hasMore}
      isLoadingMore={isLoadingMore}
      loadingMoreLabel={loadingMoreLabel}
      onToggle={handleToggle}
      onSelect={handleSelect}
      onSearchChange={onSearchChange}
      onLoadMore={onLoadMore}
    />
  );
}
