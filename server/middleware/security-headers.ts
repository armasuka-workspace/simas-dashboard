/**
 * Security headers (production only: the dev server needs eval/websocket for HMR).
 * Built per request so connect-src follows NUXT_PUBLIC_API_BASE_URL at runtime, not at build time.
 * The policy itself lives in server/utils/csp.ts.
 */
export default defineEventHandler((event) => {
  if (import.meta.dev) return

  const { apiBaseUrl } = useRuntimeConfig(event).public
  setResponseHeaders(event, {
    'Content-Security-Policy': buildCsp(String(apiBaseUrl ?? '')),
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  })
})
