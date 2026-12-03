import { defineVitestConfig } from '@nuxt/test-utils/config'

// Runs tests inside a Nuxt environment so auto-imports (ref, useRuntimeConfig, navigateTo, ...)
// behave exactly as in the app. Tests must not call the real backend.
export default defineVitestConfig({
  test: {
    environment: 'nuxt',
    include: ['test/**/*.test.ts'],
    environmentOptions: {
      nuxt: {
        domEnvironment: 'happy-dom'
      }
    }
  }
})
