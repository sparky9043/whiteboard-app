import { render, screen } from "@testing-library/react";
import userEvent from '@testing-library/user-event';
import axios, { AxiosError } from "axios";
import type { AxiosResponse } from "axios";
import Login from "../pages/Login";
import { createMemoryRouter, RouterProvider } from "react-router";
import Home from "../pages/Home";

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

const renderLogin = () => {
  const router = createMemoryRouter([
    {
      path: '/',
      element: <Home />,
    },
    {
      path: '/login',
      element: <Login />,
    },
    {
      path: '/dashboard',
      element: <div>dashboard page</div>,
    }
  ], { initialEntries: ['/login']});

  render(<RouterProvider router={router} />);
  return router;
};

describe('Login page', () => {
  it('shows a username field, a password field and a submit button', () => {
    renderLogin();

    expect(screen.getByLabelText(/username/i)).toHaveAttribute('type', 'text');
    expect(screen.getByLabelText(/password/i)).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: /log in/i })).toHaveAttribute('type', 'submit');
  });

  it('starts with empty fields', () => {
    renderLogin();

    expect(screen.getByLabelText(/username/i)).toHaveValue('');
    expect(screen.getByLabelText(/password/i)).toHaveValue('');
  });

  it('updates the fields as the user types', async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText(/username/i), 'alice');
    await user.type(screen.getByLabelText(/password/i), 'password123');

    expect(screen.getByLabelText(/username/i)).toHaveValue('alice');
    expect(screen.getByLabelText(/password/i)).toHaveValue('password123');
  });

  it('sends the username and password to /api/login', async () => {
    const postSpy = vi.spyOn(axios, 'post').mockResolvedValueOnce({
      data: { token: 'fake-token', id: '1', username: 'alice' },
    });

    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText(/username/i), 'alice');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(postSpy).toHaveBeenCalledWith('/api/login', {
      username: 'alice',
      password: 'password123',
    });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows the error message from the server when login fails', async () => {
    const response = {
      status: 401,
      data: { error: { message: 'Invalid username or password' } },
    } as AxiosResponse;

    vi.spyOn(axios, 'post').mockRejectedValueOnce(
      new AxiosError('Request failed with status code 401', '401', undefined, undefined, response)
    );
    
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText(/username/i), 'alice');
    await user.type(screen.getByLabelText(/password/i), 'wrongpassword');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid username or password');
  });

  it('shows a general error message when the server cannot be reached', async () => {
    vi.spyOn(axios, 'post').mockRejectedValueOnce(new AxiosError('Network Error'));
    const user = userEvent.setup();
    renderLogin();

    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/something went wrong/i);
  });

  it('saves the logged-in user to localStorage', async () => {
    vi.spyOn(axios, 'post').mockResolvedValueOnce({
      data: { token: 'fake-token', id: '1', username: 'alice' }
    });
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText(/username/i), 'alice');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(JSON.parse(localStorage.getItem('loggedInUser') ?? 'null')).toEqual({
      token: 'fake-token',
      id: '1',
      username: 'alice',
    });
  });

  it('renders the dashboard page and the /dashboard path', async () => {
    vi.spyOn(axios, 'post').mockResolvedValueOnce({
      data: { token: 'fake-token', id: '1', username: 'alice' }
    });
    const user = userEvent.setup();
    const router = renderLogin();

    await user.type(screen.getByLabelText(/username/i), 'alice');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByText(/dashboard page/i)).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/dashboard');
  });

  it('stays on login page and local storage is empty if user credential is bad', async () => {
    const response = {
      status: 401,
      data: { error: { message: 'Invalid username or password' } },
    } as AxiosResponse;

    vi.spyOn(axios, 'post').mockRejectedValueOnce(
      new AxiosError('Request failed with status code 401', '401', undefined, undefined, response)
    );

    const user = userEvent.setup();
    const router = renderLogin();

    await user.type(screen.getByLabelText(/username/i), 'alice');
    await user.type(screen.getByLabelText(/password/i), 'wrongpassword');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid username or password');
    expect(localStorage.getItem('loggedInUser')).toBeNull();
    expect(router.state.location.pathname).toBe('/login');
  });
});

