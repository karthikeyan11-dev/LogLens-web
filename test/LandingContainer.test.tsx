import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { LANDING_COPY, LANDING_TIMING } from '@/constants/landing';
import { APP_ROUTES } from '@/constants/routes';
import { LandingContainer } from '@/containers/landing/LandingContainer';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual<Record<string, unknown>>('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('LandingContainer', () => {
  const scrollIntoViewMock = jest.fn();

  beforeEach(() => {
    jest.useFakeTimers();
    mockNavigate.mockReset();
    scrollIntoViewMock.mockReset();
    Element.prototype.scrollIntoView = scrollIntoViewMock;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('types Welcome LogLens progressively, supports section scrolling, mobile menu, and auth navigation', () => {
    render(
      <MemoryRouter>
        <LandingContainer />
      </MemoryRouter>,
    );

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
});
