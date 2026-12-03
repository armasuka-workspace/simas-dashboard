/**
 * Security headers (production only: the dev server needs eval/websocket for HMR).
 * Built per request so connect-src follows NUXT_PUBLIC_API_BASE_URL at runtime, not at build time.
 * 'unsafe-inline' scripts: Nuxt SSR inlines its payload; tighten with nonces if needed.
 */
export default defineEventHandler((event) => {
  if (import.meta.dev) return

  const { apiBaseUrl } = useRuntimeConfig(event).public
  setResponseHeaders(event, {
    'Content-Security-Policy': [
      'default-src \'self\'',
      'script-src \'self\' \'unsafe-inline\'',
      'style-src \'self\' \'unsafe-inline\' https://fonts.googleapis.com',
      'font-src \'self\' https://fonts.gstatic.com',
      'img-src \'self\' data: blob:',
      `connect-src 'self' ${apiBaseUrl}`,
      'object-src \'none\'',
      'base-uri \'self\'',
      'form-action \'self\'',
      'frame-ancestors \'none\''
    ].join('; '),
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  })
})
