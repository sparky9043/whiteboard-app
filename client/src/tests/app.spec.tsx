import { render, screen } from '@testing-library/react';
import App from '../AppRouter';

describe('App component', () => {
  it('renders the Hello World div', () => {
    render(<App />);
    expect(screen.getByText(/Hello World/i)).toBeInTheDocument();
  });
});