import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import routes from "../routes";
import userEvent from '@testing-library/user-event';

const renderAt = (path: string) => {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
};

describe('AppRouter', () => {
  it('renders the home page at /', () => {
    renderAt('/');

    expect(screen.getByRole('heading', { name: /welcome to pixelboard/i })).toBeInTheDocument();
  });

  it('renders the login page at /login', () => {
    renderAt('/login');

    expect(screen.getByRole('heading', { name: /login/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /welcome to pixelboard/i })).not.toBeInTheDocument();
  });

  it.each(['/', '/login'])('shows the nav bar with Home and Login links at %s', (path) => {
    renderAt(path);

    expect(screen.getByRole('link', { name: /home/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /login/i })).toHaveAttribute('href', '/login');
  });

  it('marks only the current page link as active', () => {
    renderAt('/login');

    expect(screen.getByRole('link', { name: /login/i })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /home/i })).not.toHaveAttribute('aria-current');
  });

  it('goes to the login page when the Login link is clicked', async () => {
    renderAt('/');

    await userEvent.click(screen.getByRole('link', { name: /login/i }));

    expect(screen.getByRole('heading', { name: /login/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /welcome to pixelboard/i })).not.toBeInTheDocument();
  });

  it('goes back to the home page when the Home link is clicked', async () => {
    renderAt('/login');

    await userEvent.click(screen.getByRole('link', { name: /home/i }));

    expect(screen.getByRole('heading', { name: /welcome to pixelboard/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /login/i })).not.toBeInTheDocument();
  });
});
