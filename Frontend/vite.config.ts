import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Forward API calls to the standalone backend, so no CORS setup is needed in development.
    proxy: {
      '/api': 'http://localhost:5066',
      '/uploads': 'http://localhost:5066',
    },
  },
});
