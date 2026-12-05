import { render, screen } from '@testing-library/react';
import { test, expect } from 'vitest';
import App from './design/App';

test('renders the portfolio landing route', () => {
  window.history.pushState({}, 'About', '/about');
  render(<App />);
  const heading = screen.getByRole('heading', { name: /Hi, I'm Shiva/i });
  expect(heading).not.toBeNull();
});
