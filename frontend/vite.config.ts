import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { renderSiteHead } from '../backend/src/cms/head.ts'

/**
 * Public pages the API does not render. Their title, description, robots and
 * canonical are written into static HTML at build time, so the first response
 * is correct without depending on the API being awake. Vercel serves these
 * files before applying its rewrites; the CMS can still override them in the
 * browser.
 */
const STATIC_HEAD_PATHS = ['/services', '/investors', '/careers', '/news', '/privacy']

function staticPageHeads(): Plugin {
  return {
    name: 'static-page-heads',
    apply: 'build',
    // writeBundle only runs after the bundle was written, so a failed build surfaces its own error.
    writeBundle(options) {
      const dist = options.dir ?? path.resolve(import.meta.dirname, 'dist')
      const shell = readFileSync(path.join(dist, 'index.html'), 'utf8')
      for (const route of STATIC_HEAD_PATHS) {
        const html = renderSiteHead(shell, route, {}, { bootstrap: false, rewriteAssets: false })
        const dir = path.join(dist, route)
        mkdirSync(dir, { recursive: true })
        writeFileSync(path.join(dir, 'index.html'), html)
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), staticPageHeads()],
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
