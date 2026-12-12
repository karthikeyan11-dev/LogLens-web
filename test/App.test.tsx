import { render, screen } from '@testing-library/react';

import { App } from '@/App';
import { LANDING_COPY } from '@/constants/landing';

describe('App', () => {
  it('renders the matte-dark Landing page on the root route', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: LANDING_COPY.title }).textContent).toBe(
      LANDING_COPY.title,
    );
  });
});
