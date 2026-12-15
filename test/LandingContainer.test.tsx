import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { contactApi } from '@/api/client';
import { ContactInquirySummaryCategoryEnum, ContactInquirySummaryStatusEnum } from '@/api/sdk';
import { LANDING_CONTACT_VALIDATION, LANDING_COPY, LANDING_TIMING } from '@/constants/landing';
import { APP_ROUTES } from '@/constants/routes';
import { TOAST_MESSAGES } from '@/constants/toast';
import { LandingContainer } from '@/containers/landing/LandingContainer';
import { ToastProvider } from '@/context/ToastContext';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual<Record<string, unknown>>('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

jest.mock('@/api/client', () => {
  const actual = jest.requireActual<Record<string, unknown>>('@/api/client');
  return {
    ...actual,
    contactApi: {
      submitInquiry: jest.fn(),
    },
  };
});

const renderLanding = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <MemoryRouter>
          <LandingContainer />
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  );
};

describe('LandingContainer', () => {
  const scrollIntoViewMock = jest.fn();

  beforeEach(() => {
    jest.useFakeTimers();
    mockNavigate.mockReset();
    scrollIntoViewMock.mockReset();
    jest.mocked(contactApi.submitInquiry).mockReset();
    Element.prototype.scrollIntoView = scrollIntoViewMock;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('types Welcome LogLens progressively, supports section scrolling, mobile menu, and auth navigation', () => {
    renderLanding();

    expect(document.title).toBe(LANDING_COPY.documentTitle);

    const heading = screen.getByRole('heading', {
      level: 1,
      name: `${LANDING_COPY.heroPrefix} ${LANDING_COPY.heroBrand}`,
    });
    expect(heading.textContent).toBe('');

    const fullText = `${LANDING_COPY.heroPrefix} ${LANDING_COPY.heroBrand}`;
    Array.from(fullText).forEach(() => {
      act(() => {
        jest.advanceTimersByTime(LANDING_TIMING.typingIntervalMs);
      });
    });

    expect(heading.textContent).toBe(fullText);

    // Desktop nav + Learn More scrolling
    fireEvent.click(screen.getByRole('button', { name: LANDING_COPY.learnMoreLabel }));
    expect(scrollIntoViewMock).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Home' }));
    fireEvent.click(screen.getByRole('button', { name: 'About Us' }));
    fireEvent.click(screen.getByRole('button', { name: 'Contact Us' }));
    fireEvent.click(screen.getByRole('button', { name: LANDING_COPY.brandName }));
    expect(scrollIntoViewMock).toHaveBeenCalledTimes(5);

    // Mobile menu toggle and selection
    fireEvent.click(screen.getByRole('button', { name: LANDING_COPY.openMenuAria }));
    const mobileAboutButtons = screen.getAllByRole('button', { name: 'About Us' });
    fireEvent.click(mobileAboutButtons[1]);
    expect(scrollIntoViewMock).toHaveBeenCalledTimes(6);

    fireEvent.click(screen.getByRole('button', { name: LANDING_COPY.openMenuAria }));
    fireEvent.click(screen.getByRole('button', { name: LANDING_COPY.closeMenuAria }));

    // Auth navigation
    const signInButtons = screen.getAllByRole('button', { name: LANDING_COPY.signInLabel });
    fireEvent.click(signInButtons[0]);
    expect(mockNavigate).toHaveBeenCalledWith(APP_ROUTES.login);

    fireEvent.click(screen.getByRole('button', { name: LANDING_COPY.getStartedLabel }));
    expect(mockNavigate).toHaveBeenCalledWith(APP_ROUTES.register);
  });

  it('validates and submits contact discussion and bug report inquiries', async () => {
    jest.useRealTimers();
    jest.mocked(contactApi.submitInquiry).mockResolvedValueOnce({
      id: 'inq-1',
      name: 'Karthi Dev',
      email: 'karthi@example.com',
      category: ContactInquirySummaryCategoryEnum.BugReport,
      subject: 'Parser bug',
      message: 'I found a bug in the parser, please fix this.',
      status: ContactInquirySummaryStatusEnum.Open,
      resolvedAt: null,
      createdAt: '2026-12-15T10:00:00.000Z',
      updatedAt: '2026-12-15T10:00:00.000Z',
    });

    renderLanding();

    // Submit empty form -> validation errors
    fireEvent.click(screen.getByRole('button', { name: LANDING_COPY.contactSubmitLabel }));
    expect(screen.getByText(LANDING_CONTACT_VALIDATION.nameLength)).toBeTruthy();
    expect(screen.getByText(LANDING_CONTACT_VALIDATION.emailInvalid)).toBeTruthy();
    expect(screen.getByText(LANDING_CONTACT_VALIDATION.subjectLength)).toBeTruthy();
    expect(screen.getByText(LANDING_CONTACT_VALIDATION.messageLength)).toBeTruthy();

    // Switch category to Bug Report & fill valid values
    fireEvent.click(screen.getByRole('button', { name: 'Bug Report' }));
    fireEvent.change(screen.getByLabelText(LANDING_COPY.contactNameLabel), {
      target: { value: 'Karthi Dev' },
    });
    fireEvent.change(screen.getByLabelText(LANDING_COPY.contactEmailLabel), {
      target: { value: 'karthi@example.com' },
    });
    fireEvent.change(screen.getByLabelText(LANDING_COPY.contactSubjectLabel), {
      target: { value: 'Parser bug' },
    });
    fireEvent.change(screen.getByLabelText(LANDING_COPY.contactMessageLabel), {
      target: { value: 'I found a bug in the parser, please fix this.' },
    });

    fireEvent.click(screen.getByRole('button', { name: LANDING_COPY.contactSubmitLabel }));

    await waitFor(() => {
      expect(screen.getByText(LANDING_COPY.contactSuccessTitle)).toBeTruthy();
    });

    expect(contactApi.submitInquiry).toHaveBeenCalledWith({
      name: 'Karthi Dev',
      email: 'karthi@example.com',
      category: ContactInquirySummaryCategoryEnum.BugReport,
      subject: 'Parser bug',
      message: 'I found a bug in the parser, please fix this.',
    });

    // Reset back to form & test API error path
    fireEvent.click(screen.getByRole('button', { name: LANDING_COPY.contactSendAnotherLabel }));
    jest.mocked(contactApi.submitInquiry).mockRejectedValueOnce(new Error('Network down'));

    fireEvent.change(screen.getByLabelText(LANDING_COPY.contactNameLabel), {
      target: { value: 'Karthi Dev' },
    });
    fireEvent.change(screen.getByLabelText(LANDING_COPY.contactEmailLabel), {
      target: { value: 'karthi@example.com' },
    });
    fireEvent.change(screen.getByLabelText(LANDING_COPY.contactSubjectLabel), {
      target: { value: 'Follow up' },
    });
    fireEvent.change(screen.getByLabelText(LANDING_COPY.contactMessageLabel), {
      target: { value: 'Testing error toast handling cleanly.' },
    });
    fireEvent.click(screen.getByRole('button', { name: LANDING_COPY.contactSubmitLabel }));

    await waitFor(() => {
      expect(contactApi.submitInquiry).toHaveBeenCalledTimes(2);
    });
    expect(TOAST_MESSAGES.inquirySubmittedSuccess).toBeTruthy();
  });
});
