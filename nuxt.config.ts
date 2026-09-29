/**
 * Nuxt Configuration
 * SIMAS Dashboard Application
 */
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },

  // ==============================================
  // Modules
  // ==============================================
  modules: [
    '@nuxt/ui',
    '@nuxt/image',
    '@nuxt/scripts'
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
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap' }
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
  // Nitro Configuration (Server)
  // ==============================================
  nitro: {
    preset: 'node-server',
    routeRules: {
      '/api/**': { cors: true },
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
