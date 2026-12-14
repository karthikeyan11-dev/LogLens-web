import { type ReactElement, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { DateRangePickerView } from '@/components/common/DateRangePickerView';
import { DATE_RANGE_COPY } from '@/constants/logs';
import {
  buildCalendarDays,
  buildYearGrid,
  formatDateRangeLabel,
  toDayKey,
  YEAR_GRID_SIZE,
} from '@/utils/dateRange';

export type DateRangePickerContainerProps = {
  readonly startDate: Date | null;
  readonly endDate: Date | null;
  readonly onChange: (startDate: Date | null, endDate: Date | null) => void;
  readonly ariaLabel?: string | undefined;
  readonly menuAlign?: 'left' | 'right' | undefined;
};

type ViewPeriod = {
  readonly year: number;
  readonly month: number;
};

export function DateRangePickerContainer({
  startDate,
  endDate,
  onChange,
  ariaLabel,
  menuAlign,
}: DateRangePickerContainerProps): ReactElement {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const initialAnchor = startDate ?? new Date();
  const [isOpen, setIsOpen] = useState(false);
  const [isYearPickerOpen, setIsYearPickerOpen] = useState(false);
  const [viewPeriod, setViewPeriod] = useState<ViewPeriod>(() => ({
    year: initialAnchor.getFullYear(),
    month: initialAnchor.getMonth(),
  }));
  const [yearGridAnchor, setYearGridAnchor] = useState(() => initialAnchor.getFullYear());
  const [draftStart, setDraftStart] = useState<Date | null>(startDate);
  const [draftEnd, setDraftEnd] = useState<Date | null>(endDate);

  useEffect(() => {
    setDraftStart(startDate);
    setDraftEnd(endDate);
  }, [startDate, endDate]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleMouseDown = (event: MouseEvent): void => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setIsYearPickerOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setIsYearPickerOpen(false);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleToggle = useCallback(() => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        const anchor = startDate ?? new Date();
        setViewPeriod({ year: anchor.getFullYear(), month: anchor.getMonth() });
        setYearGridAnchor(anchor.getFullYear());
        setDraftStart(startDate);
        setDraftEnd(endDate);
      }
      setIsYearPickerOpen(false);
      return next;
    });
  }, [startDate, endDate]);

  const handleToggleYearPicker = useCallback(() => {
    setYearGridAnchor(viewPeriod.year);
    setIsYearPickerOpen((prev) => !prev);
  }, [viewPeriod.year]);

  const handlePrevPeriod = useCallback(() => {
    if (isYearPickerOpen) {
      setYearGridAnchor((prev) => prev - YEAR_GRID_SIZE);
      return;
    }
    setViewPeriod((prev) =>
      prev.month === 0
        ? { year: prev.year - 1, month: 11 }
        : { year: prev.year, month: prev.month - 1 },
    );
  }, [isYearPickerOpen]);

  const handleNextPeriod = useCallback(() => {
    if (isYearPickerOpen) {
      setYearGridAnchor((prev) => prev + YEAR_GRID_SIZE);
      return;
    }
    setViewPeriod((prev) =>
      prev.month === 11
        ? { year: prev.year + 1, month: 0 }
        : { year: prev.year, month: prev.month + 1 },
    );
  }, [isYearPickerOpen]);

  const handleSelectYear = useCallback((year: number) => {
    setViewPeriod((prev) => ({ year, month: prev.month }));
    setYearGridAnchor(year);
    setIsYearPickerOpen(false);
  }, []);

  const handleSelectDate = useCallback(
    (selected: Date) => {
      if (!draftStart || draftEnd) {
        setDraftStart(selected);
        setDraftEnd(null);
        return;
      }

      if (toDayKey(selected) < toDayKey(draftStart)) {
        setDraftStart(selected);
        setDraftEnd(draftStart);
        onChange(selected, draftStart);
      } else {
        setDraftEnd(selected);
        onChange(draftStart, selected);
      }
      setIsOpen(false);
      setIsYearPickerOpen(false);
    },
    [draftStart, draftEnd, onChange],
  );

  const handleClear = useCallback(() => {
    setDraftStart(null);
    setDraftEnd(null);
    onChange(null, null);
    setIsOpen(false);
    setIsYearPickerOpen(false);
  }, [onChange]);

  const days = useMemo(
    () => buildCalendarDays(viewPeriod.year, viewPeriod.month),
    [viewPeriod.year, viewPeriod.month],
  );
  const years = useMemo(() => buildYearGrid(yearGridAnchor), [yearGridAnchor]);
  const monthName = new Date(viewPeriod.year, viewPeriod.month, 1).toLocaleDateString('en-US', {
    month: 'long',
  });
  const label = formatDateRangeLabel(startDate, endDate, DATE_RANGE_COPY.placeholder);

  return (
    <DateRangePickerView
      containerRef={containerRef}
      isOpen={isOpen}
      isYearPickerOpen={isYearPickerOpen}
      label={label}
      hasSelection={Boolean(startDate)}
      monthName={monthName}
      viewYear={viewPeriod.year}
      years={years}
      days={days}
      draftStart={draftStart}
      draftEnd={draftEnd}
      ariaLabel={ariaLabel}
      menuAlign={menuAlign}
      onToggle={handleToggle}
      onToggleYearPicker={handleToggleYearPicker}
      onPrevPeriod={handlePrevPeriod}
      onNextPeriod={handleNextPeriod}
      onSelectYear={handleSelectYear}
      onSelectDate={handleSelectDate}
      onClear={handleClear}
    />
  );
}
