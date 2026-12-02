import { defineConfig } from 'vite';
export default defineConfig({
  base: '/',
  build: { outDir: 'dist', sourcemap: false },
  server: {
    host: '0.0.0.0',
    proxy: { '/api': { target: process.env.VITE_DEV_API_TARGET || 'http://127.0.0.1:5000', changeOrigin: true } }
  }
});
