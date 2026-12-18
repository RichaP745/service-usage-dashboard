import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Local frontend origin with the backend exposed through /api.
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      // Keep local API requests on the Vite origin and forward them to Express.
      '/api': 'http://localhost:3000',
    },
  },
});
