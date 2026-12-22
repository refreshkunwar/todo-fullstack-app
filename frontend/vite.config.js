import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the browser only talks to port 5173. Vite passes /api calls on to the
// backend, so the login cookie stays on one origin and no CORS setup is needed.
const api = process.env.API_URL || 'http://127.0.0.1:4000';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true, proxy: { '/api': api } },
});
