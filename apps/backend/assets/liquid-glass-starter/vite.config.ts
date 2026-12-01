import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Standalone Liquid Glass starter. The static CSS/DOM engine is local to this
// starter and intentionally has no optical runtime dependency.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
