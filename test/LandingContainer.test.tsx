import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { LANDING_COPY } from '@/constants/landing';
import { APP_ROUTES } from '@/constants/routes';
import { LandingContainer } from '@/containers/landing/LandingContainer';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual<Record<string, unknown>>('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('LandingContainer', () => {
  beforeEach(() => {
    mockNavigate.mockReset();
  });

  it('renders LogLens landing page and navigates to register or login on button clicks', () => {
    render(
      <MemoryRouter>
        <LandingContainer />
      </MemoryRouter>,
    );

    expect(document.title).toBe(LANDING_COPY.documentTitle);
    expect(screen.getByRole('heading', { name: LANDING_COPY.title }).textContent).toBe(
      LANDING_COPY.title,
    );

    fireEvent.click(screen.getByRole('button', { name: LANDING_COPY.tryItLabel }));
    expect(mockNavigate).toHaveBeenCalledWith(APP_ROUTES.register);

    fireEvent.click(screen.getByRole('button', { name: LANDING_COPY.signInLabel }));
    expect(mockNavigate).toHaveBeenCalledWith(APP_ROUTES.login);
  });
});
