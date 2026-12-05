import path from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Retired URLs must return an HTTP 404 before Vite's SPA fallback.
function retiredRoute(req: IncomingMessage, res: ServerResponse, next: () => void) {
  let pathname: string
  try {
    pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname)
  } catch {
    res.writeHead(400)
    res.end('Invalid URL')
    return
  }
  if (/^\/admin(?:\/|$)/i.test(pathname)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('Not found')
    return
  }
  next()
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(), tailwindcss(),
    {
      name: 'retired-route-404',
      configureServer(server) { server.middlewares.use(retiredRoute) },
      configurePreviewServer(server) { server.middlewares.use(retiredRoute) },
    },
  ],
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
