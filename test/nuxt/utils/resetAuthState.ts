import { useSession } from '~/composables/useSession'

/** Clears every place the app keeps auth state (both storages and the in-memory session), so tests start clean. */
export function resetAuthState() {
  localStorage.clear()
  sessionStorage.clear()
  useSession().hydrate(true)
}
