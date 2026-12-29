import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['src/tests/**/*.{test,spec}.?(c|m)[jt]s?(x)'],
    setupFiles: './src/tests/setup.ts',
  },
});
