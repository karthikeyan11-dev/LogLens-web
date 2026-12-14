import { fireEvent, render, screen } from '@testing-library/react';

import { DATE_RANGE_COPY } from '@/constants/logs';
import { DateRangePickerContainer } from '@/containers/common/DateRangePickerContainer';

describe('DateRangePickerContainer', () => {
  it('opens calendar, navigates months/years (even and odd), selects range, and clears', () => {
    const onChange = jest.fn();
    const initialStart = new Date(2026, 0, 10);
    const initialEnd = new Date(2026, 0, 12);

    const { rerender } = render(
      <DateRangePickerContainer
        startDate={initialStart}
        endDate={initialEnd}
        menuAlign="left"
        onChange={onChange}
      />,
    );

    // Instruction tooltip is present
    expect(screen.getByRole('button', { name: DATE_RANGE_COPY.helpAria })).toBeTruthy();
    expect(screen.getByRole('tooltip').textContent).toBe(DATE_RANGE_COPY.helpTooltip);

    // Open calendar
    const trigger = screen.getByRole('button', { name: DATE_RANGE_COPY.ariaLabel });
    fireEvent.click(trigger);
    expect(screen.getByText('January')).toBeTruthy();
    expect(screen.getByRole('button', { name: DATE_RANGE_COPY.selectYearAria })).toBeTruthy();

    // Open year grid: verify both even and odd years are rendered, paginate years, select 2025
    fireEvent.click(screen.getByRole('button', { name: DATE_RANGE_COPY.selectYearAria }));
    expect(screen.getByRole('button', { name: '2025' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '2026' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '2027' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: DATE_RANGE_COPY.prevYearsAria }));
    fireEvent.click(screen.getByRole('button', { name: DATE_RANGE_COPY.nextYearsAria }));
    fireEvent.click(screen.getByRole('button', { name: '2025' }));
    expect(screen.getByRole('button', { name: DATE_RANGE_COPY.selectYearAria }).textContent).toBe(
      '2025',
    );

    // Navigate backward across year boundary (Jan 2025 -> Dec 2024)
    fireEvent.click(screen.getByRole('button', { name: DATE_RANGE_COPY.prevMonthAria }));
    expect(screen.getByText('December')).toBeTruthy();
    expect(screen.getByRole('button', { name: DATE_RANGE_COPY.selectYearAria }).textContent).toBe(
      '2024',
    );

    // Navigate forward across year boundary (Dec 2024 -> Jan 2025 -> Feb 2025)
    fireEvent.click(screen.getByRole('button', { name: DATE_RANGE_COPY.nextMonthAria }));
    expect(screen.getByText('January')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: DATE_RANGE_COPY.nextMonthAria }));
    expect(screen.getByText('February')).toBeTruthy();

    // Navigate back to Jan 2025 and select reverse range (15th then 12th -> auto-swaps)
    fireEvent.click(screen.getByRole('button', { name: DATE_RANGE_COPY.prevMonthAria }));
    fireEvent.click(screen.getByRole('button', { name: '2025-01-15' }));
    fireEvent.click(screen.getByRole('button', { name: '2025-01-12' }));
    expect(onChange).toHaveBeenCalledWith(new Date(2025, 0, 12), new Date(2025, 0, 15));

    // Reopen and select forward range (10th then 14th in current month)
    rerender(<DateRangePickerContainer startDate={null} endDate={null} onChange={onChange} />);
    const now = new Date();
    const day10Key = `${String(now.getFullYear())}-${String(now.getMonth() + 1).padStart(2, '0')}-10`;
    const day14Key = `${String(now.getFullYear())}-${String(now.getMonth() + 1).padStart(2, '0')}-14`;
    fireEvent.click(screen.getByRole('button', { name: DATE_RANGE_COPY.ariaLabel }));
    fireEvent.click(screen.getByRole('button', { name: day10Key }));
    fireEvent.click(screen.getByRole('button', { name: day14Key }));
    expect(onChange).toHaveBeenLastCalledWith(
      new Date(now.getFullYear(), now.getMonth(), 10),
      new Date(now.getFullYear(), now.getMonth(), 14),
    );

    // Clear selection via inline X button
    rerender(
      <DateRangePickerContainer
        startDate={initialStart}
        endDate={initialStart}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: DATE_RANGE_COPY.clearAria }));
    expect(onChange).toHaveBeenLastCalledWith(null, null);

    // Close via Escape and outside mousedown
    fireEvent.click(screen.getByRole('button', { name: DATE_RANGE_COPY.ariaLabel }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: DATE_RANGE_COPY.ariaLabel }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
