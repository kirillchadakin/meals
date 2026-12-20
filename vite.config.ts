import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const { VITE_BASE_PATH = '/' } = loadEnv(mode, process.cwd(), 'VITE_')
  const path = VITE_BASE_PATH.trim().replace(/^\/+|\/+$/g, '')
  const base = path ? `/${path}/` : '/'
  const escapedBase = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        base,
        scope: base,
        strategies: 'generateSW',
        registerType: 'prompt',
        injectRegister: false,
        includeManifestIcons: false,
        workbox: {
          cacheId: 'meals',
          clientsClaim: true,
          cleanupOutdatedCaches: false,
          globPatterns: ['**/*.{html,js,css,woff,woff2,ttf,otf,eot,png,svg,jpg,jpeg,webp,avif,gif,ico}'],
          navigateFallback: 'index.html',
          navigateFallbackAllowlist: [new RegExp(`^${escapedBase}(?:index\\.html)?(?:\\?|$)`)],
        },
        manifest: {
          id: base,
          name: 'Покупки на неделю',
          short_name: 'Покупки',
          lang: 'ru',
          display: 'standalone',
          start_url: base,
          scope: base,
          theme_color: '#ffffff',
          background_color: '#f4f4f5',
          icons: [
            { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
      }),
    ],
  }
})
