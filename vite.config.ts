import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // These browsers support CSS light-dark(). Older targets make the build rewrite it in a way
  // that breaks sections with their own color-scheme (the top bar and the network map).
  build: { cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'] },
  // Forward API calls to the backend during development.
  server: { proxy: { '/api': 'http://localhost:8000' } },
});
