import { render, screen, within } from "@testing-library/react";
import userEvent from '@testing-library/user-event';
import axios, { AxiosError } from "axios";
import type { AxiosResponse } from "axios";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router";
import routes from "../routes";
import type { Board } from "../types/boards.types";
import type { LoginResponse } from "../types/users.types";

// Same users and board titles as the server's tests/helper.ts (seedUsers + seedBoards)
const alice: LoginResponse = {
  token: 'alice-token',
  id: '2b1f6c1e-0d6a-4a52-9a3e-6f1d2c3b4a51',
  username: 'alice',
};

const aliceBoards: Board[] = [
  {
    id: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
    title: "Alice's math board",
    ownerId: alice.id,
    createdAt: '2026-12-01T09:30:00.000Z',
  },
  {
    id: '9b2f3a4c-1d2e-4f5a-8b6c-7d8e9f0a1b2c',
    title: "Alice's science board",
    ownerId: alice.id,
    createdAt: '2026-12-02T14:05:00.000Z',
  },
];

const bobId = '3c2a7d2f-1e7b-4b63-8b4f-7a2e3d4c5b62';
const bobBoards: Board[] = [
  { id: 'a1b2c3d4-0001-4000-8000-000000000001', title: "Bob's history board", ownerId: bobId, createdAt: '2026-12-01T10:00:00.000Z' },
  { id: 'a1b2c3d4-0002-4000-8000-000000000002', title: "Bob's art board", ownerId: bobId, createdAt: '2026-12-01T11:00:00.000Z' },
  { id: 'a1b2c3d4-0003-4000-8000-000000000003', title: "Bob's music board", ownerId: bobId, createdAt: '2026-12-01T12:00:00.000Z' },
];

// The same format BoardList uses, so the test doesn't depend on the machine's locale
const readable = (isoString: string) =>
  new Date(isoString).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

// BoardList uses useQuery, so it needs a QueryClientProvider. A new client per test means
// no cached boards leak between tests, and retry: false shows errors right away.
const renderAt = (path: string) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createMemoryRouter(routes, { initialEntries: [path] });

  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
  return router;
};

// The <ul> that holds the boards (the dashboard has its own <ul> of links too)
const boardList = async (firstTitle: string) => {
  const item = await screen.findByText(new RegExp(firstTitle));
  return item.closest('ul')!;
};

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('Board list', () => {
  it('shows alice her boards after she logs in and opens the board list', async () => {
    vi.spyOn(axios, 'post').mockResolvedValueOnce({ data: alice });
    const getSpy = vi.spyOn(axios, 'get').mockResolvedValueOnce({ data: aliceBoards });
    const user = userEvent.setup();
    const router = renderAt('/login');

    await user.type(screen.getByLabelText(/username/i), 'alice');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /log in/i }));
    await user.click(await screen.findByRole('link', { name: /view board/i }));

    expect(router.state.location.pathname).toBe('/dashboard/boards');
    expect(await screen.findByText(/Alice's math board/)).toBeInTheDocument();
    expect(screen.getByText(/Alice's science board/)).toBeInTheDocument();
    expect(getSpy).toHaveBeenCalledWith('/api/boards', {
      headers: { Authorization: 'Bearer alice-token' },
    });
  });

  it('sends the saved token in the Authorization header', async () => {
    localStorage.setItem('loggedInUser', JSON.stringify(alice));
    const getSpy = vi.spyOn(axios, 'get').mockResolvedValueOnce({ data: aliceBoards });
    renderAt('/dashboard/boards');

    await screen.findByText(/Alice's math board/);

    expect(getSpy).toHaveBeenCalledTimes(1);
    expect(getSpy).toHaveBeenCalledWith('/api/boards', {
      headers: { Authorization: 'Bearer alice-token' },
    });
  });

  it('shows one list item per board, each with its title and a readable created date', async () => {
    localStorage.setItem('loggedInUser', JSON.stringify(alice));
    vi.spyOn(axios, 'get').mockResolvedValueOnce({ data: aliceBoards });
    renderAt('/dashboard/boards');

    const list = await boardList("Alice's math board");
    const items = within(list).getAllByRole('listitem');

    expect(items).toHaveLength(2);
    aliceBoards.forEach((board, index) => {
      expect(items[index]).toHaveTextContent(board.title);

      const time = items[index].querySelector('time');
      expect(time).toHaveAttribute('datetime', board.createdAt);
      expect(time).toHaveTextContent(readable(board.createdAt));
      expect(time).not.toHaveTextContent(board.createdAt);   // not the raw ISO string
    });
  });

  it('shows as many list items as the server returns (bob has three)', async () => {
    const bob: LoginResponse = { token: 'bob-token', id: bobId, username: 'bob' };
    localStorage.setItem('loggedInUser', JSON.stringify(bob));
    vi.spyOn(axios, 'get').mockResolvedValueOnce({ data: bobBoards });
    renderAt('/dashboard/boards');

    const list = await boardList("Bob's history board");
    const items = within(list).getAllByRole('listitem');

    expect(items).toHaveLength(3);
    expect(items.map((item) => item.textContent)).toEqual([
      expect.stringContaining("Bob's history board"),
      expect.stringContaining("Bob's art board"),
      expect.stringContaining("Bob's music board"),
    ]);
  });

  it('shows a loading message while the boards are being fetched', async () => {
    localStorage.setItem('loggedInUser', JSON.stringify(alice));
    vi.spyOn(axios, 'get').mockReturnValueOnce(new Promise(() => {}));   // never answers
    renderAt('/dashboard/boards');

    expect(await screen.findByText(/loading boards/i)).toBeInTheDocument();
  });

  it('shows a message instead of a list when the user has no boards', async () => {
    localStorage.setItem('loggedInUser', JSON.stringify(alice));
    vi.spyOn(axios, 'get').mockResolvedValueOnce({ data: [] });
    renderAt('/dashboard/boards');

    expect(await screen.findByText(/you don't have any boards yet/i)).toBeInTheDocument();
    expect(screen.queryByText(/Alice's/)).not.toBeInTheDocument();
  });

  it('asks the user to log in, without calling the server, when no user is saved', async () => {
    const getSpy = vi.spyOn(axios, 'get');
    renderAt('/dashboard/boards');

    expect(await screen.findByRole('alert')).toHaveTextContent('You need to log in to see your boards.');
    expect(getSpy).not.toHaveBeenCalled();
  });

  it("shows the server's error message when the token is rejected", async () => {
    localStorage.setItem('loggedInUser', JSON.stringify(alice));
    const response = {
      status: 401,
      data: { error: { message: 'Invalid or expired token' } },
    } as AxiosResponse;
    vi.spyOn(axios, 'get').mockRejectedValueOnce(
      new AxiosError('Request failed with status code 401', '401', undefined, undefined, response)
    );
    renderAt('/dashboard/boards');

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid or expired token');
    expect(screen.queryByText(/Alice's/)).not.toBeInTheDocument();
  });
});
