import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import cesium from 'vite-plugin-cesium';

export default defineConfig(({ command }) => ({
  // Served from https://ozbayemrah.github.io/SPEN-Satellite-Network/ on GitHub Pages;
  // stays "/" for local dev so the Vite dev server proxy keeps working.
  base: command === 'build' ? '/SPEN-Satellite-Network/' : '/',
  plugins: [react(), cesium()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 4096,
  },
}));
