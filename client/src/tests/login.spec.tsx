import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from '@testing-library/user-event';
import Login from "../pages/Login";

describe('Login page', () => {
  it('shows a username field, a password field and a submit button', () => {
    render(<Login />);

    expect(screen.getByLabelText(/username/i)).toHaveAttribute('type', 'text');
    expect(screen.getByLabelText(/password/i)).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: /log in/i })).toHaveAttribute('type', 'submit');
  });

  it('starts with empty fields', () => {
    render(<Login />);

    expect(screen.getByLabelText(/username/i)).toHaveValue('');
    expect(screen.getByLabelText(/password/i)).toHaveValue('');
  });

  it('updates the fields as the user types', async () => {
    const user = userEvent.setup();
    render(<Login />);

    await user.type(screen.getByLabelText(/username/i), 'alice');
    await user.type(screen.getByLabelText(/password/i), 'password123');

    expect(screen.getByLabelText(/username/i)).toHaveValue('alice');
    expect(screen.getByLabelText(/password/i)).toHaveValue('password123');
  });

  it('does not reload the page when the form is submitted', () => {
    render(<Login />);
    const form = screen.getByRole('button', { name: /log in/i }).closest('form')!;

    // fireEvent returns false when the handler called event.preventDefault()
    expect(fireEvent.submit(form)).toBe(false);
  });
});
