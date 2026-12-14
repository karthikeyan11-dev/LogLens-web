export type CalendarDay = {
  readonly date: Date;
  readonly key: string;
  readonly dayNumber: number;
  readonly inCurrentMonth: boolean;
};

const CALENDAR_CELL_COUNT = 42;
export const YEAR_GRID_SIZE = 12;
const SHORT_DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  month: 'short',
  day: 'numeric',
};

export const buildYearGrid = (anchorYear: number): readonly number[] => {
  const startYear = Math.floor(anchorYear / YEAR_GRID_SIZE) * YEAR_GRID_SIZE;
  return Array.from({ length: YEAR_GRID_SIZE }, (_, index) => startYear + index);
};

export const toDayKey = (date: Date): string => {
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const isSameDay = (left: Date | null, right: Date | null): boolean => {
  if (!left || !right) {
    return false;
  }
  return toDayKey(left) === toDayKey(right);
};

export const isBetweenDays = (target: Date, start: Date | null, end: Date | null): boolean => {
  if (!start || !end) {
    return false;
  }
  const targetKey = toDayKey(target);
  return targetKey > toDayKey(start) && targetKey < toDayKey(end);
};

export const buildCalendarDays = (year: number, month: number): readonly CalendarDay[] => {
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = firstOfMonth.getDay();
  const gridStart = new Date(year, month, 1 - startOffset);

  const days: CalendarDay[] = [];
  for (let index = 0; index < CALENDAR_CELL_COUNT; index += 1) {
    const cellDate = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + index,
    );
    days.push({
      date: cellDate,
      key: toDayKey(cellDate),
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === month && cellDate.getFullYear() === year,
    });
  }
  return days;
};

export const toFromDateIso = (date: Date): string =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0).toISOString();

export const toToDateIso = (date: Date): string =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999).toISOString();

export const formatDateRangeLabel = (
  startDate: Date | null,
  endDate: Date | null,
  placeholder: string,
): string => {
  if (!startDate) {
    return placeholder;
  }
  const startLabel = startDate.toLocaleDateString(undefined, SHORT_DATE_OPTIONS);
  if (!endDate || isSameDay(startDate, endDate)) {
    return startLabel;
  }
  const endLabel = endDate.toLocaleDateString(undefined, SHORT_DATE_OPTIONS);
  return `${startLabel} – ${endLabel}`;
};
