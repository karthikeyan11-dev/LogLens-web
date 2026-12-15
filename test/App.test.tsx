import { render, screen } from '@testing-library/react';

import { App } from '@/App';
import { LANDING_COPY } from '@/constants/landing';

describe('App', () => {
  it('renders the matte-dark Landing page on the root route', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: `${LANDING_COPY.heroPrefix} ${LANDING_COPY.heroBrand}`,
      }),
    ).toBeTruthy();
  });
});
