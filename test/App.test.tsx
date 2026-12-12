import { render, screen } from '@testing-library/react';

import { App } from '@/App';

describe('App', () => {
  it('renders LogLens heading', () => {
    render(<App />);
    expect(screen.getByText('LogLens').textContent).toBe('LogLens');
  });
});
