/**
 * Session state (architecture Part 6). The single owner of auth state.
 *
 * - Client only: the session is never populated on the server, so tokens cannot end up in the SSR payload.
 * - Persistence goes through `SessionStore` (localStorage / sessionStorage today, same keys as before).
 * - Makes no HTTP calls; that is the services' job.
 */
import { createBrowserSessionStore } from '~/api/core/session-store'
import type { Persistence, SessionStore } from '~/api/core/session-store'
import { isUserRole } from '~/api/types/auth'
import type { SessionResponse, SessionUser, UserRole } from '~/api/types/auth'
import type { SessionSummary } from '~/api/core/route-policy'

export interface Session {
  accessToken: string
  refreshToken: string | null
  /** As received; unit undocumented (G5) */
  expiresIn: number | null
  user: SessionUser
  persistence: Persistence
}

export type ClearReason = 'logout' | 'expired' | 'forbidden'

export interface UseSession {
  session: Readonly<Ref<Session | null>>
  user: ComputedRef<SessionUser | null>
  role: ComputedRef<UserRole | null>
  /** What the route guard needs */
  summary: ComputedRef<SessionSummary | null>
  isAuthenticated: ComputedRef<boolean>
  isHydrated: Readonly<Ref<boolean>>
  /** Reads storage into state. Runs once automatically on the client; pass `true` to force a re-read. */
  hydrate: (force?: boolean) => void
  /** Stores a SessionResponse. Returns `false` (and stores nothing) if it has no access token or no user. */
  apply: (response: SessionResponse, opts: { persistence: Persistence }) => boolean
  getAccessToken: () => string | null
  clear: (reason?: ClearReason) => void
  /** Interim: the contract has no logout endpoint (G2), so this only clears locally. */
  logout: () => Promise<void>
}

export const useSession = (): UseSession => {
  const state = useState<Session | null>('simas:session', () => null)
  const hydrated = useState<boolean>('simas:session-hydrated', () => false)

  // Created on demand so it is only touched on the client.
  const store = (): SessionStore => createBrowserSessionStore()

  const hydrate = (force = false) => {
    if (!import.meta.client) return
    if (hydrated.value && !force) return
    const stored = store().read()
    state.value = stored
      ? {
          accessToken: stored.accessToken,
          refreshToken: stored.refreshToken,
          expiresIn: stored.expiresIn,
          user: stored.user as SessionUser,
          persistence: stored.persistence
        }
      : null
    hydrated.value = true
  }

  // Read storage the first time anything asks for the session on the client.
  hydrate()

  const apply: UseSession['apply'] = (response, { persistence }) => {
    if (!import.meta.client) return false
    // `token` is a legacy field earlier code accepted; the contract only has `access_token`.
    const accessToken = response.access_token || response.token
    if (!accessToken || typeof response.user !== 'object' || response.user === null) return false

    const session: Session = {
      accessToken,
      refreshToken: response.refresh_token || null,
      expiresIn: typeof response.expires_in === 'number' ? response.expires_in : null,
      user: response.user,
      persistence
    }
    store().write(session)
    state.value = session
    hydrated.value = true
    return true
  }

  const clear: UseSession['clear'] = () => {
    if (import.meta.client) store().clear()
    state.value = null
  }

  const role = computed<UserRole | null>(() => {
    const value = state.value?.user?.role
    return isUserRole(value) ? value : null
  })

  return {
    session: state,
    user: computed(() => state.value?.user ?? null),
    role,
    summary: computed(() => state.value ? { role: role.value } : null),
    isAuthenticated: computed(() => state.value !== null),
    isHydrated: hydrated,
    hydrate,
    apply,
    getAccessToken: () => state.value?.accessToken ?? null,
    clear,
    logout: async () => clear('logout')
  }
}
