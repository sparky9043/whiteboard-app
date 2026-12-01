import { fireEvent, render, screen } from "@testing-library/react";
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

  it('updates the fields as the user types', () => {
    render(<Login />);

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'alice' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'password123' } });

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
