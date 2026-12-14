import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import {
  AdminUserSummaryRoleEnum,
  ListAdminUsersLimitEnum,
  ListAdminUsersRoleEnum,
  ListAdminUsersSortByEnum,
  ListAdminUsersSortOrderEnum,
  UserProfileRoleEnum,
} from '@/api/sdk';
import { ADMIN_COPY } from '@/constants/admin';
import { SEARCH_DEBOUNCE_MS } from '@/constants/logs';
import { APP_ROUTES } from '@/constants/routes';
import { AdminUsersContainer } from '@/containers/admin/AdminUsersContainer';

const mockUseAuth = jest.fn();
const mockUseAdminUsersQuery = jest.fn();
const mockUseUpdateAdminUserStatusMutation = jest.fn();

jest.mock('@/hooks/useAuth', () => ({
  get useAuth() {
    return mockUseAuth;
  },
}));

jest.mock('@/hooks/useAdminQueries', () => ({
  get useAdminUsersQuery() {
    return mockUseAdminUsersQuery;
  },
}));

jest.mock('@/hooks/useAdminMutations', () => ({
  get useUpdateAdminUserStatusMutation() {
    return mockUseUpdateAdminUserStatusMutation;
  },
}));

describe('AdminUsersContainer', () => {
  const refetch = jest.fn();
  const mutateStatus = jest.fn(
    (_variables: { userId: string; isActive: boolean }, options?: { onSettled?: () => void }) => {
      options?.onSettled?.();
    },
  );

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAuth.mockReturnValue({
      user: {
        id: 'admin-1',
        email: 'admin@example.com',
        name: 'Platform Admin',
        role: UserProfileRoleEnum.SuperAdmin,
        createdAt: '2026-12-10T10:00:00Z',
      },
      token: 'token',
      isAuthenticated: true,
      isUserLoading: false,
      setSession: jest.fn(),
      clearSession: jest.fn(),
    });
    mockUseUpdateAdminUserStatusMutation.mockReturnValue({
      mutate: mutateStatus,
      isPending: false,
      variables: undefined,
    });
    mockUseAdminUsersQuery.mockImplementation((params?: { page?: number }) => ({
      isLoading: false,
      isFetching: false,
      isError: false,
      error: null,
      refetch,
      data: {
        items: [
          {
            id: 'admin-1',
            email: 'admin@example.com',
            name: 'Platform Admin',
            role: AdminUserSummaryRoleEnum.SuperAdmin,
            isActive: true,
            deactivatedAt: null,
            lastLoginAt: '2026-12-14T10:00:00Z',
            createdAt: '2026-12-10T10:00:00Z',
          },
          {
            id: 'u-active',
            email: 'active@example.com',
            name: 'Active User',
            role: AdminUserSummaryRoleEnum.User,
            isActive: true,
            deactivatedAt: null,
            lastLoginAt: '2026-12-13T10:00:00Z',
            createdAt: '2026-12-11T10:00:00Z',
          },
          {
            id: 'u-inactive',
            email: 'inactive@example.com',
            name: 'Inactive User',
            role: AdminUserSummaryRoleEnum.User,
            isActive: false,
            deactivatedAt: '2026-12-12T10:00:00Z',
            lastLoginAt: null,
            createdAt: '2026-12-12T10:00:00Z',
          },
        ],
        page: params?.page ?? 1,
        limit: 20,
        total: 65,
        hasMore: true,
      },
    }));
  });

  it('supports search, status toggle, filters, sorting, limit, pagination, and status mutations', () => {
    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardAdminUsers]}>
        <Routes>
          <Route path={APP_ROUTES.dashboardAdminUsers} element={<AdminUsersContainer />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Active User')).toBeTruthy();
    expect(screen.getByText('Inactive User')).toBeTruthy();
    expect(screen.getByText(ADMIN_COPY.users.actions.selfTag)).toBeTruthy();
    expect(screen.getByText(ADMIN_COPY.users.actions.protected)).toBeTruthy();

    // Debounced search (500ms)
    jest.useFakeTimers();
    fireEvent.change(screen.getByPlaceholderText(ADMIN_COPY.users.searchPlaceholder), {
      target: { value: 'alice' },
    });
    expect(mockUseAdminUsersQuery).not.toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'alice' }),
    );
    act(() => {
      jest.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
    });
    expect(mockUseAdminUsersQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'alice', page: 1 }),
    );
    jest.useRealTimers();

    // Matte-black status toggle: Active -> Inactive -> All
    fireEvent.click(screen.getByRole('button', { name: 'Active' }));
    expect(mockUseAdminUsersQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ isActive: true, page: 1 }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Inactive' }));
    expect(mockUseAdminUsersQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ isActive: false, page: 1 }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(mockUseAdminUsersQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ isActive: undefined, page: 1 }),
    );

    // Role filter
    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.users.roleFilterAriaLabel }));
    fireEvent.click(screen.getByRole('option', { name: 'User' }));
    expect(mockUseAdminUsersQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ role: ListAdminUsersRoleEnum.User, page: 1 }),
    );
    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.users.roleFilterAriaLabel }));
    fireEvent.click(screen.getByRole('option', { name: 'All roles' }));
    expect(mockUseAdminUsersQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ role: undefined, page: 1 }),
    );

    // Sort by & sort order
    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.users.sortByAriaLabel }));
    fireEvent.click(screen.getByRole('option', { name: 'Name' }));
    expect(mockUseAdminUsersQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ sortBy: ListAdminUsersSortByEnum.Name, page: 1 }),
    );
    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.users.sortOrderAriaLabel }));
    fireEvent.click(screen.getByRole('option', { name: 'Ascending' }));
    expect(mockUseAdminUsersQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ sortOrder: ListAdminUsersSortOrderEnum.Asc, page: 1 }),
    );

    // Limit selector (10, 50, 20)
    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.users.limitAriaLabel }));
    fireEvent.click(screen.getByRole('option', { name: '10 / page' }));
    expect(mockUseAdminUsersQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ limit: ListAdminUsersLimitEnum.NUMBER_10, page: 1 }),
    );
    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.users.limitAriaLabel }));
    fireEvent.click(screen.getByRole('option', { name: '50 / page' }));
    expect(mockUseAdminUsersQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ limit: ListAdminUsersLimitEnum.NUMBER_50, page: 1 }),
    );
    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.users.limitAriaLabel }));
    fireEvent.click(screen.getByRole('option', { name: '20 / page' }));
    expect(mockUseAdminUsersQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ limit: ListAdminUsersLimitEnum.NUMBER_20, page: 1 }),
    );

    // Pagination: next, previous, direct page jump
    fireEvent.click(screen.getByText(ADMIN_COPY.users.pagination.nextLabel));
    expect(mockUseAdminUsersQuery).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }));
    fireEvent.click(screen.getByText(ADMIN_COPY.users.pagination.previousLabel));
    expect(mockUseAdminUsersQuery).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1 }));
    fireEvent.click(
      screen.getByRole('button', { name: `${ADMIN_COPY.users.pagination.pageAriaPrefix} 2` }),
    );
    expect(mockUseAdminUsersQuery).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }));

    // Reset filters
    fireEvent.click(screen.getByText(ADMIN_COPY.users.resetFiltersLabel));
    expect(mockUseAdminUsersQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({
        page: 1,
        search: undefined,
        role: undefined,
        isActive: undefined,
        sortBy: ListAdminUsersSortByEnum.CreatedAt,
        sortOrder: ListAdminUsersSortOrderEnum.Desc,
        limit: ListAdminUsersLimitEnum.NUMBER_20,
      }),
    );

    // Deactivate confirmation dialog (cancel then confirm)
    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.users.actions.deactivate }));
    expect(screen.getByText(ADMIN_COPY.users.confirmDialog.deactivateTitle)).toBeTruthy();
    fireEvent.click(
      screen.getByRole('button', { name: ADMIN_COPY.users.confirmDialog.cancelLabel }),
    );
    expect(screen.queryByText(ADMIN_COPY.users.confirmDialog.deactivateTitle)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.users.actions.deactivate }));
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: ADMIN_COPY.users.confirmDialog.deactivateConfirm,
      }),
    );
    expect(mutateStatus).toHaveBeenCalledTimes(1);
    expect(mutateStatus.mock.calls[0]?.[0]).toEqual({ userId: 'u-active', isActive: false });

    // Activate confirmation dialog
    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.users.actions.activate }));
    expect(screen.getByText(ADMIN_COPY.users.confirmDialog.activateTitle)).toBeTruthy();
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: ADMIN_COPY.users.confirmDialog.activateConfirm,
      }),
    );
    expect(mutateStatus).toHaveBeenCalledTimes(2);
    expect(mutateStatus.mock.calls[1]?.[0]).toEqual({ userId: 'u-inactive', isActive: true });
  });

  it('handles error/retry, pending row update, and undefined data fallback', () => {
    mockUseUpdateAdminUserStatusMutation.mockReturnValue({
      mutate: mutateStatus,
      isPending: true,
      variables: { userId: 'u-active', isActive: false },
    });
    mockUseAdminUsersQuery.mockReturnValue({
      isLoading: false,
      isFetching: false,
      isError: true,
      error: new Error('Users fetch failed'),
      refetch,
      data: undefined,
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardAdminUsers]}>
        <Routes>
          <Route path={APP_ROUTES.dashboardAdminUsers} element={<AdminUsersContainer />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Users fetch failed')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(refetch).toHaveBeenCalledTimes(1);
    unmount();

    // Pending row state with data present
    mockUseAdminUsersQuery.mockReturnValue({
      isLoading: false,
      isFetching: false,
      isError: false,
      error: null,
      refetch,
      data: {
        items: [
          {
            id: 'u-active',
            email: 'active@example.com',
            name: 'Active User',
            role: AdminUserSummaryRoleEnum.User,
            isActive: true,
            deactivatedAt: null,
            lastLoginAt: null,
            createdAt: '2026-12-11T10:00:00Z',
          },
        ],
        page: 1,
        limit: 20,
        total: 1,
        hasMore: false,
      },
    });

    render(
      <MemoryRouter initialEntries={[APP_ROUTES.dashboardAdminUsers]}>
        <Routes>
          <Route path={APP_ROUTES.dashboardAdminUsers} element={<AdminUsersContainer />} />
        </Routes>
      </MemoryRouter>,
    );

    const deactivateBtn = screen.getByRole('button', {
      name: ADMIN_COPY.users.actions.deactivate,
    });
    expect((deactivateBtn as HTMLButtonElement).disabled).toBe(true);
  });
});
