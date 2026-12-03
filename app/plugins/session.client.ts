/**
 * Client-only: loads the stored session before the first route guard runs and keeps tabs in sync.
 * Login or logout in another tab (localStorage) updates this tab; if the current page is no longer allowed, leave it.
 */
import { decide } from '~/api/core/route-policy'
import { STORAGE_KEYS } from '~/api/core/session-store'

const WATCHED_KEYS: readonly string[] = Object.values(STORAGE_KEYS)

export default defineNuxtPlugin((nuxtApp) => {
  const session = useSession()
  session.hydrate()

  window.addEventListener('storage', (event) => {
    // sessionStorage is per tab; only localStorage changes are cross-tab. `key === null` means "cleared".
    if (event.storageArea !== window.localStorage) return
    if (event.key !== null && !WATCHED_KEYS.includes(event.key)) return

    session.hydrate(true)
    nuxtApp.runWithContext(() => {
      const decision = decide(useRoute().path, session.summary.value)
      if (!decision.allow) void navigateTo(decision.redirect)
    })
  })
})
