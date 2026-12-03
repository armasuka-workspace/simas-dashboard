/**
 * Nuxt Configuration
 * SIMAS Dashboard Application
 */
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  // Temporarily disabled during the Nuxt 4.7.1 upgrade (DevTools is no longer bundled with Nuxt)
  devtools: { enabled: false },

  // ==============================================
  // Modules
  // ==============================================
  modules: [
    '@nuxt/ui',
    '@nuxt/image',
    '@nuxt/scripts',
    '@nuxt/eslint'
  ],

  // ==============================================
  // Global CSS
  // ==============================================
  css: [
    '~/assets/css/variables.css'
  ],

  // ==============================================
  // App Configuration
  // ==============================================
  app: {
    head: {
      title: 'SIMAS - Sistem Informasi Akademik Sekolah',
      htmlAttrs: { lang: 'id' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Sistem Informasi Akademik Sekolah - Kelola aktivitas akademik dengan mudah' },
        { name: 'theme-color', content: '#049787' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap' }
      ]
    }
  },

  // ==============================================
  // Runtime Config
  // ==============================================
  runtimeConfig: {
    public: {
      // Base URL tanpa /api/v1 karena endpoint auth legacy (/auth/*) tidak memiliki prefix /api/v1
      // API v1 routes (/api/v1/*) akan menggunakan endpoint lengkap dari composable
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL || 'http://localhost:8080',
      appUrl: process.env.NUXT_PUBLIC_APP_URL || 'http://localhost:3000'
    }
  },

  // ==============================================
  // Rendering
  // ==============================================
  // The session lives only in the browser, so the three protected areas render client-side
  // (no flash of protected HTML, no hydration mismatch). Public pages, login and registration stay SSR.
  // This is UX only: the backend still enforces every role.
  routeRules: {
    '/super-admin/**': { ssr: false },
    '/admin-sekolah/**': { ssr: false },
    '/guru/**': { ssr: false }
  },

  // ==============================================
  // Nitro Configuration (Server)
  // ==============================================
  nitro: {
    preset: 'node-server',
    routeRules: {
      '/health': { headers: { 'cache-control': 'no-cache' } }
    }
  },

  // ==============================================
  // TypeScript Configuration
  // ==============================================
  typescript: {
    strict: true,
    typeCheck: false // Disable during dev to avoid false positives
  },

  // ==============================================
  // Vite Configuration
  // ==============================================
  vite: {
    server: {
      allowedHosts: [
        '.trycloudflare.com',
        'localhost'
      ]
    }
  },

  // ==============================================
  // Future Compatibility
  // ==============================================
  future: {
    compatibilityVersion: 4
  }
})
