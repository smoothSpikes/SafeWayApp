import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Vite Configuration for SafeWay Hub
 * Handles environment variable injection and optimized build output.
 */
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    target: 'esnext',
    minify: 'esbuild',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'map-vendor': ['leaflet'],
          'ui-vendor': ['lucide-react']
        }
      }
    }
  },
  server: {
    port: 3000,
    strictPort: true,
    host: true
  },
  // Ensure environment variables are correctly handled
  envPrefix: 'VITE_'
});
