import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // The engine must stay importable (and inert) where Web Audio does not exist.
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
