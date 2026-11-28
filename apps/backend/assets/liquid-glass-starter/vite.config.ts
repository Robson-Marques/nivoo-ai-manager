import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Standalone Liquid Glass starter. The optical engine ships in
// design-system/liquid-glass/engine and needs only React + React DOM.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
