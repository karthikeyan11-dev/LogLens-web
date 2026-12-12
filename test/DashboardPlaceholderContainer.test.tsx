import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { DASHBOARD_PLACEHOLDER_COPY } from '@/constants/auth';
import { APP_ROUTES } from '@/constants/routes';
import { DashboardPlaceholderContainer } from '@/containers/dashboard/DashboardPlaceholderContainer';
import { AuthProvider } from '@/context/AuthContext';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual<Record<string, unknown>>('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('DashboardPlaceholderContainer', () => {
  it('renders authenticated placeholder and signs out to login', () => {
    const client = new QueryClient();
    render(
      <QueryClientProvider client={client}>
        <AuthProvider>
          <MemoryRouter>
            <DashboardPlaceholderContainer />
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>,
    );

    expect(document.title).toBe(DASHBOARD_PLACEHOLDER_COPY.documentTitle);
    fireEvent.click(screen.getByRole('button', { name: DASHBOARD_PLACEHOLDER_COPY.signOutLabel }));
    expect(mockNavigate).toHaveBeenCalledWith(APP_ROUTES.login);
  });
});
