import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Shared backend sources must use the frontend's installed Zod on Vercel.
    dedupe: ['zod'],
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    fs: { allow: [path.resolve(import.meta.dirname, '..')] },
    port: 5173,
    proxy: {
      // Keep browser requests/cookies same-origin when testing the deployed API locally.
      '/api': {
        target: loadEnv(mode, import.meta.dirname, 'VITE_').VITE_API_BASE_URL || 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
}))
