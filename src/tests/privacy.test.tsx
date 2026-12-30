import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../App';

const storageSpies: ReturnType<typeof vi.spyOn>[] = [];

function spyNetwork(): void {
  const localStorageMock = {
    setItem: vi.fn(),
    getItem: vi.fn(() => null),
    removeItem: vi.fn(),
    clear: vi.fn(),
  };
  Object.defineProperty(window, 'localStorage', { value: localStorageMock, writable: true });
  Object.defineProperty(window, 'sessionStorage', { value: localStorageMock, writable: true });
  vi.spyOn(Storage.prototype, 'setItem');
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.reject(new Error('network blocked')))
  );
  vi.stubGlobal(
    'XMLHttpRequest',
    class {
      open(): void {}
      send(): void {}
      addEventListener(): void {}
      setRequestHeader(): void {}
    }
  );
  vi.stubGlobal('navigator', {
    ...(globalThis as unknown as Navigator),
    sendBeacon: vi.fn(() => false),
  });
  vi.stubGlobal(
    'WebSocket',
    class {
      constructor() {}
      close(): void {}
      addEventListener(): void {}
    }
  );
  storageSpies.push(vi.spyOn(Storage.prototype, 'setItem'));
}

beforeEach(() => {
  storageSpies.length = 0;
});

afterEach(() => {
  vi.unstubAllGlobals();
  for (const spy of storageSpies) spy.mockRestore();
  storageSpies.length = 0;
});

describe('privacy', () => {
  it('performs typed validation without network or storage', () => {
    spyNetwork();
    render(<App />);
    const input = screen.getByLabelText(/Identifier/i);
    fireEvent.change(input, { target: { value: 'L17110MH1973PLC019786' } });
    fireEvent.click(screen.getByRole('button', { name: /^Validate$/i }));
    expect(screen.getByText(/^Status: Valid$/i)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
    expect(Storage.prototype.setItem).not.toHaveBeenCalled();
  });

  it('clears all data after confirmation without network or storage', () => {
    spyNetwork();
    render(<App />);
    const input = screen.getByLabelText(/Identifier/i);
    fireEvent.change(input, { target: { value: 'L17110MH1973PLC019786' } });
    fireEvent.click(screen.getByRole('button', { name: /^Validate$/i }));
    expect(screen.getByText(/^Status: Valid$/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Clear all data/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm clear/i }));
    expect((input as HTMLInputElement).value).toBe('');
    expect(screen.queryByText(/^Status: Valid$/i)).not.toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
    expect(Storage.prototype.setItem).not.toHaveBeenCalled();
  });
});
