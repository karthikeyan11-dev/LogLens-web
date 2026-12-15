import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { adminApi } from '@/api/client';
import {
  ContactInquirySummaryCategoryEnum,
  ContactInquirySummaryStatusEnum,
  ListAdminInquiriesCategoryEnum,
  ListAdminInquiriesLimitEnum,
  ListAdminInquiriesStatusEnum,
} from '@/api/sdk';
import { ADMIN_COPY } from '@/constants/admin';
import { AdminInquiriesContainer } from '@/containers/admin/AdminInquiriesContainer';
import { ToastProvider } from '@/context/ToastContext';

jest.mock('@/api/client', () => {
  const actual = jest.requireActual<Record<string, unknown>>('@/api/client');
  const actualAdminApi = actual.adminApi as Record<string, unknown>;
  return {
    ...actual,
    adminApi: {
      ...actualAdminApi,
      listInquiries: jest.fn(),
      updateInquiryStatus: jest.fn(),
    },
  };
});

const renderAdminInquiries = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <MemoryRouter>
          <AdminInquiriesContainer />
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  );
};

describe('AdminInquiriesContainer', () => {
  const openBug = {
    id: 'inq-1',
    name: 'Alice Dev',
    email: 'alice@example.com',
    category: ContactInquirySummaryCategoryEnum.BugReport,
    subject: 'Parser crash',
    message: 'I found a bug in the parser.',
    status: ContactInquirySummaryStatusEnum.Open,
    resolvedAt: null,
    createdAt: '2026-12-15T10:00:00.000Z',
    updatedAt: '2026-12-15T10:00:00.000Z',
  };

  const resolvedDiscussion = {
    id: 'inq-2',
    name: 'Bob Viewer',
    email: 'bob@example.com',
    category: ContactInquirySummaryCategoryEnum.Discussion,
    subject: 'Retention TTL',
    message: 'How long are logs cached?',
    status: ContactInquirySummaryStatusEnum.Resolved,
    resolvedAt: '2026-12-15T11:00:00.000Z',
    createdAt: '2026-12-15T09:00:00.000Z',
    updatedAt: '2026-12-15T11:00:00.000Z',
  };

  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('lists inquiries, filters by search/status/category/limit, inspects modal, and triages statuses', async () => {
    jest.mocked(adminApi.listInquiries).mockImplementation((params) =>
      Promise.resolve({
        items: [openBug, resolvedDiscussion],
        page: params?.page ?? 1,
        limit: params?.limit ?? 20,
        total: 40,
        totalPages: 2,
      }),
    );

    renderAdminInquiries();

    await waitFor(() => {
      expect(screen.getByText('Parser crash')).toBeTruthy();
      expect(screen.getByText('Retention TTL')).toBeTruthy();
    });

    // Search debounce
    fireEvent.change(screen.getByLabelText(ADMIN_COPY.inquiries.searchAriaLabel), {
      target: { value: 'parser' },
    });
    act(() => {
      jest.advanceTimersByTime(550);
    });
    await waitFor(() => {
      expect(adminApi.listInquiries).toHaveBeenLastCalledWith(
        expect.objectContaining({ search: 'parser', page: 1 }),
      );
    });

    // Status toggles (Open -> In Review -> Resolved -> All)
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    await waitFor(() => {
      expect(adminApi.listInquiries).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: ListAdminInquiriesStatusEnum.Open }),
      );
    });

    fireEvent.click(screen.getByRole('button', { name: 'In Review' }));
    await waitFor(() => {
      expect(adminApi.listInquiries).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: ListAdminInquiriesStatusEnum.InReview }),
      );
    });

    fireEvent.click(screen.getByRole('button', { name: 'Resolved' }));
    await waitFor(() => {
      expect(adminApi.listInquiries).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: ListAdminInquiriesStatusEnum.Resolved }),
      );
    });

    // Category dropdown (Discussion, Bug Report)
    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.inquiries.categoryAriaLabel }));
    fireEvent.click(screen.getByRole('option', { name: 'Bug Report' }));
    await waitFor(() => {
      expect(adminApi.listInquiries).toHaveBeenLastCalledWith(
        expect.objectContaining({ category: ListAdminInquiriesCategoryEnum.BugReport }),
      );
    });

    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.inquiries.categoryAriaLabel }));
    fireEvent.click(screen.getByRole('option', { name: 'Discussion' }));
    await waitFor(() => {
      expect(adminApi.listInquiries).toHaveBeenLastCalledWith(
        expect.objectContaining({ category: ListAdminInquiriesCategoryEnum.Discussion }),
      );
    });

    // Limit dropdown (10, 50, 20)
    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.inquiries.limitAriaLabel }));
    fireEvent.click(screen.getByRole('option', { name: '10 / page' }));
    await waitFor(() => {
      expect(adminApi.listInquiries).toHaveBeenLastCalledWith(
        expect.objectContaining({ limit: ListAdminInquiriesLimitEnum.NUMBER_10 }),
      );
    });

    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.inquiries.limitAriaLabel }));
    fireEvent.click(screen.getByRole('option', { name: '50 / page' }));
    await waitFor(() => {
      expect(adminApi.listInquiries).toHaveBeenLastCalledWith(
        expect.objectContaining({ limit: ListAdminInquiriesLimitEnum.NUMBER_50 }),
      );
    });

    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.inquiries.limitAriaLabel }));
    fireEvent.click(screen.getByRole('option', { name: '20 / page' }));

    // Reset filters
    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.inquiries.resetFiltersLabel }));
    await waitFor(() => {
      expect(adminApi.listInquiries).toHaveBeenLastCalledWith(
        expect.objectContaining({ search: undefined, status: undefined, category: undefined }),
      );
    });

    // Inspect modal + update status from modal
    const inspectButtons = screen.getAllByRole('button', {
      name: ADMIN_COPY.inquiries.actions.inspect,
    });
    fireEvent.click(inspectButtons[0]);
    expect(screen.getByRole('dialog')).toBeTruthy();

    jest.mocked(adminApi.updateInquiryStatus).mockResolvedValueOnce({
      ...openBug,
      status: ContactInquirySummaryStatusEnum.Resolved,
      resolvedAt: '2026-12-15T12:00:00.000Z',
    });

    const modalResolveButtons = screen.getAllByRole('button', { name: 'Resolved' });
    fireEvent.click(modalResolveButtons[modalResolveButtons.length - 1]);

    await waitFor(() => {
      expect(adminApi.updateInquiryStatus).toHaveBeenCalledWith(openBug.id, {
        status: ContactInquirySummaryStatusEnum.Resolved,
      });
    });

    const closeButtons = screen.getAllByRole('button', {
      name: ADMIN_COPY.inquiries.actions.close,
    });
    fireEvent.click(closeButtons[0]);
    expect(screen.queryByRole('dialog')).toBeNull();

    // Table inline status actions: In Review, Resolve, Reopen
    jest.mocked(adminApi.updateInquiryStatus).mockResolvedValue({
      ...openBug,
      status: ContactInquirySummaryStatusEnum.InReview,
    });

    const inReviewButtons = screen.getAllByRole('button', {
      name: ADMIN_COPY.inquiries.actions.markInReview,
    });
    fireEvent.click(inReviewButtons[inReviewButtons.length - 1]);
    await waitFor(() => {
      expect(adminApi.updateInquiryStatus).toHaveBeenCalledTimes(2);
    });

    fireEvent.click(
      screen.getByRole('button', { name: ADMIN_COPY.inquiries.actions.markResolved }),
    );
    await waitFor(() => {
      expect(adminApi.updateInquiryStatus).toHaveBeenCalledTimes(3);
    });

    fireEvent.click(screen.getByRole('button', { name: ADMIN_COPY.inquiries.actions.reopen }));
    await waitFor(() => {
      expect(adminApi.updateInquiryStatus).toHaveBeenCalledTimes(4);
    });

    // Pagination buttons (Next -> Previous)
    fireEvent.click(screen.getByRole('button', { name: /next/i }));
    await waitFor(() => {
      expect(adminApi.listInquiries).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }));
    });
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /prev/i })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /prev/i }));
    await waitFor(() => {
      expect(adminApi.listInquiries).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1 }));
    });
  });

  it('renders error state on fetch failure and retries cleanly', async () => {
    jest.useRealTimers();
    jest.mocked(adminApi.listInquiries).mockRejectedValueOnce(new Error('Load failed'));

    renderAdminInquiries();

    await waitFor(() => {
      expect(screen.getByText('Load failed')).toBeTruthy();
    });

    jest.mocked(adminApi.listInquiries).mockResolvedValueOnce({
      items: [],
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 0,
    });

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => {
      expect(screen.getByText(ADMIN_COPY.inquiries.emptyTitle)).toBeTruthy();
    });
  });
});
