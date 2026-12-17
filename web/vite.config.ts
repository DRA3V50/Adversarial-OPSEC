import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative asset paths allow the static build to be hosted at the repository's
// GitHub Pages project URL as well as at localhost during development.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
