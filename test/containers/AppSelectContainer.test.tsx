import { fireEvent, render, screen } from '@testing-library/react';

import { AppSelectContainer } from '@/containers/common/AppSelectContainer';

describe('AppSelectContainer', () => {
  it('opens custom dropdown menu, selects option, handles outside clicks, and closes on Escape', () => {
    const onChange = jest.fn();
    render(
      <div>
        <button type="button">Outside Element</button>
        <AppSelectContainer
          value="unknown"
          ariaLabel="Status filter"
          options={[
            { value: 'all', label: 'All statuses' },
            { value: 'COMPLETED', label: 'Completed' },
          ]}
          onChange={onChange}
        />
      </div>,
    );

    const trigger = screen.getByRole('button', { name: 'Status filter' });
    fireEvent.click(trigger);
    expect(screen.getByRole('listbox')).toBeTruthy();

    // Non-Escape key keeps menu open
    fireEvent.keyDown(document, { key: 'Enter' });
    expect(screen.getByRole('listbox')).toBeTruthy();

    // Clicking inside does not close via outside-click listener
    fireEvent.mouseDown(trigger);
    expect(screen.getByRole('listbox')).toBeTruthy();

    // Clicking outside closes menu
    fireEvent.mouseDown(screen.getByRole('button', { name: 'Outside Element' }));
    expect(screen.queryByRole('listbox')).toBeNull();

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('option', { name: 'Completed' }));
    expect(onChange).toHaveBeenCalledWith('COMPLETED');
    expect(screen.queryByRole('listbox')).toBeNull();

    fireEvent.click(trigger);
    expect(screen.getByRole('listbox')).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('supports searchable dropdown input and infinite-scroll load more', () => {
    const onSearchChange = jest.fn();
    const onLoadMore = jest.fn();
    render(
      <AppSelectContainer
        value=""
        ariaLabel="Logger filter"
        selectedLabelOverride="All loggers"
        searchable
        searchValue=""
        searchPlaceholder="Search loggers..."
        emptySearchLabel="No matching loggers"
        hasMore
        isLoadingMore={false}
        loadingMoreLabel="Loading..."
        options={[{ value: 'nginx', label: 'nginx' }]}
        onChange={jest.fn()}
        onSearchChange={onSearchChange}
        onLoadMore={onLoadMore}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Logger filter' }));
    const searchInput = screen.getByPlaceholderText('Search loggers...');
    fireEvent.change(searchInput, { target: { value: 'ngi' } });
    expect(onSearchChange).toHaveBeenCalledWith('ngi');

    const listbox = screen.getByRole('listbox');
    const scrollBox = listbox.querySelector('.overflow-y-auto');
    expect(scrollBox).toBeTruthy();
    if (scrollBox) {
      fireEvent.scroll(scrollBox);
    }
    expect(onLoadMore).toHaveBeenCalled();
  });
});
