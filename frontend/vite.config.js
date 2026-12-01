import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // strictPort: the backend's CORS setting only allows this origin.
  server: { port: 5173, strictPort: true },
});
