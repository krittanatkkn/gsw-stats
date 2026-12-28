import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // GitHub Pages serves the site from /gsw-stats/, not from the domain root.
  base: '/gsw-stats/',
  plugins: [react()],
  test: { include: ['tests/**/*.test.ts'] },
});
