import { afterEach, expect } from 'vitest';
import { cleanup } from '@testing-library/react';

// @testing-library/jest-dom calls global `expect.extend` at import time,
// but vitest exposes `expect` only as an imported API. Expose vitest's
// expect globally BEFORE dynamically importing jest-dom (dynamic imports
// are not hoisted, so jest-dom's self-registration uses vitest's expect).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(globalThis as any).expect = expect;

// Trigger jest-dom's self-registration on the now-global expect.
// Result unused; the side effect registers matchers on vitest's expect.
await import('@testing-library/jest-dom');

afterEach(() => {
  cleanup();
});
