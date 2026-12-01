import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import routes from "../routes";

describe('AppRouter', () => {
  it('renders the home page at /', () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/']});

    render(<RouterProvider router={router} />);

    expect(screen.getByText(/this is the home page/i)).toBeInTheDocument();
  });
});
