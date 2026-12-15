import { Calendar, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ReactElement, RefObject } from 'react';

import { InfoTooltip } from '@/components/common/InfoTooltip';
import { DATE_RANGE_COPY } from '@/constants/logs';
import { type CalendarDay, isBetweenDays, isSameDay } from '@/utils/dateRange';

export type DateRangePickerViewProps = {
  readonly containerRef: RefObject<HTMLDivElement | null>;
  readonly isOpen: boolean;
  readonly isYearPickerOpen: boolean;
  readonly label: string;
  readonly hasSelection: boolean;
  readonly monthName: string;
  readonly viewYear: number;
  readonly years: readonly number[];
  readonly days: readonly CalendarDay[];
  readonly draftStart: Date | null;
  readonly draftEnd: Date | null;
  readonly ariaLabel?: string | undefined;
  readonly menuAlign?: 'left' | 'right' | undefined;
  readonly onToggle: () => void;
  readonly onToggleYearPicker: () => void;
  readonly onPrevPeriod: () => void;
  readonly onNextPeriod: () => void;
  readonly onSelectYear: (year: number) => void;
  readonly onSelectDate: (date: Date) => void;
  readonly onClear: () => void;
};

export function DateRangePickerView({
  containerRef,
  isOpen,
  isYearPickerOpen,
  label,
  hasSelection,
  monthName,
  viewYear,
  years,
  days,
  draftStart,
  draftEnd,
  ariaLabel = DATE_RANGE_COPY.ariaLabel,
  menuAlign = 'right',
  onToggle,
  onToggleYearPicker,
  onPrevPeriod,
  onNextPeriod,
  onSelectYear,
  onSelectDate,
  onClear,
}: DateRangePickerViewProps): ReactElement {
  const alignClass = menuAlign === 'left' ? 'left-0' : 'left-0 sm:right-0 sm:left-auto';
  const yearRangeLabel = `${String(years[0] ?? viewYear)} – ${String(years[years.length - 1] ?? viewYear)}`;

  return (
    <div ref={containerRef} className="relative">
      <div className="border-hairline bg-surface-elevated hover:border-brand/60 flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs transition-colors">
        <button
          type="button"
          aria-label={ariaLabel}
          aria-expanded={isOpen}
          onClick={onToggle}
          className="text-ink flex cursor-pointer items-center gap-2 whitespace-nowrap outline-none"
        >
          <Calendar className="text-ink-subtle h-3.5 w-3.5 shrink-0" />
          <span>{label}</span>
        </button>

        {hasSelection ? (
          <button
            type="button"
            aria-label={DATE_RANGE_COPY.clearAria}
            onClick={onClear}
            className="text-ink-subtle hover:text-ink cursor-pointer rounded p-0.5 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}

        <InfoTooltip
          ariaLabel={DATE_RANGE_COPY.helpAria}
          content={DATE_RANGE_COPY.helpTooltip}
          align="right"
        />
      </div>

      {isOpen ? (
        <div
          role="dialog"
          aria-label={ariaLabel}
          className={`border-hairline bg-surface absolute top-full z-40 mt-1.5 w-[290px] max-w-[calc(100vw-2rem)] rounded-xl border p-3.5 shadow-xl ${alignClass}`}
        >
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              aria-label={
                isYearPickerOpen ? DATE_RANGE_COPY.prevYearsAria : DATE_RANGE_COPY.prevMonthAria
              }
              onClick={onPrevPeriod}
              className="border-hairline bg-surface-elevated hover:border-brand/60 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border text-white transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {isYearPickerOpen ? (
              <button
                type="button"
                aria-label={DATE_RANGE_COPY.selectYearAria}
                onClick={onToggleYearPicker}
                className="hover:text-brand flex cursor-pointer items-center gap-1 text-xs font-semibold tracking-wide text-white transition-colors"
              >
                <span>{yearRangeLabel}</span>
                <ChevronDown className="h-3.5 w-3.5 rotate-180" />
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold tracking-wide text-white">{monthName}</span>
                <button
                  type="button"
                  aria-label={DATE_RANGE_COPY.selectYearAria}
                  onClick={onToggleYearPicker}
                  className="border-hairline bg-surface-elevated hover:border-brand/60 hover:text-brand inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold text-white transition-colors"
                >
                  <span>{viewYear}</span>
                  <ChevronDown className="h-3 w-3" />
                </button>
              </div>
            )}

            <button
              type="button"
              aria-label={
                isYearPickerOpen ? DATE_RANGE_COPY.nextYearsAria : DATE_RANGE_COPY.nextMonthAria
              }
              onClick={onNextPeriod}
              className="border-hairline bg-surface-elevated hover:border-brand/60 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border text-white transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {isYearPickerOpen ? (
            <div className="grid grid-cols-3 gap-2 py-1">
              {years.map((year) => {
                const isSelectedYear = year === viewYear;
                return (
                  <button
                    key={year}
                    type="button"
                    aria-pressed={isSelectedYear}
                    onClick={() => {
                      onSelectYear(year);
                    }}
                    className={`flex h-9 cursor-pointer items-center justify-center rounded-lg text-xs font-medium tabular-nums transition-colors ${
                      isSelectedYear
                        ? 'bg-brand text-brand-ink font-semibold'
                        : 'text-zinc-300 hover:bg-surface-elevated hover:text-white'
                    }`}
                  >
                    {year}
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              <div className="mb-1.5 grid grid-cols-7 gap-1 text-center">
                {DATE_RANGE_COPY.weekdays.map((weekday) => (
                  <span key={weekday} className="py-1 text-[11px] font-semibold text-white">
                    {weekday}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {days.map((day) => {
                  const isStart = isSameDay(day.date, draftStart);
                  const isEnd = isSameDay(day.date, draftEnd);
                  const isSelected = isStart || isEnd;
                  const isInRange = isBetweenDays(day.date, draftStart, draftEnd);

                  let cellStyle = day.inCurrentMonth
                    ? 'text-zinc-300 hover:bg-surface-elevated hover:text-white'
                    : 'text-zinc-600 hover:bg-surface-elevated/60';

                  if (isInRange) {
                    cellStyle = 'bg-brand/20 text-white hover:bg-brand/30';
                  }

                  if (isSelected) {
                    cellStyle = 'bg-brand text-brand-ink font-semibold';
                  }

                  return (
                    <button
                      key={day.key}
                      type="button"
                      aria-label={day.key}
                      aria-pressed={isSelected}
                      onClick={() => {
                        onSelectDate(day.date);
                      }}
                      className={`flex h-8 w-full cursor-pointer items-center justify-center rounded-lg text-xs tabular-nums transition-colors ${cellStyle}`}
                    >
                      {day.dayNumber}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          <div className="border-hairline mt-3 flex items-center justify-between border-t pt-2.5">
            <span className="text-ink-subtle text-[11px]">{DATE_RANGE_COPY.applyHint}</span>
            {hasSelection || draftStart ? (
              <button
                type="button"
                onClick={onClear}
                className="text-brand hover:text-brand-hover cursor-pointer text-[11px] font-semibold transition-colors"
              >
                {DATE_RANGE_COPY.clearLabel}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
