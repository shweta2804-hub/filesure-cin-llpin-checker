import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('App integration', () => {
  it('renders header', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /FileSure/i })).toBeInTheDocument();
  });
  it('single validation flow', async () => {
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByLabelText(/Identifier/i);
    await user.type(input, 'L17110MH1973PLC019786');
    await user.click(screen.getByRole('button', { name: /Validate/i }));
    expect(screen.getByText(/^Status: Valid$/i)).toBeInTheDocument();
  });
  it('clear works', async () => {
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByLabelText(/Identifier/i) as HTMLInputElement;
    await user.type(input, 'abc');
    await user.click(screen.getByRole('button', { name: /^Clear$/i }));
    expect(input.value).toBe('');
  });
});
