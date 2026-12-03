/**
 * Session storage behind an interface (architecture Part 4.3).
 *
 * Today tokens live in localStorage / sessionStorage because the backend returns them in the JSON body and
 * documents no cookies. ANY script on the page can read those (XSS risk). The interface exists so a future
 * httpOnly-cookie implementation can replace `createBrowserSessionStore` without touching `useSession` or its callers.
 *
 * The storage KEYS are the ones the app has always used, so sessions created before this change stay valid.
 */

export type Persistence = 'local' | 'session'

export interface StoredSession {
  accessToken: string
  refreshToken: string | null
  /** As received (unit undocumented, gap G5) */
  expiresIn: number | null
  /** The `user` object exactly as the backend sent it */
  user: unknown
  persistence: Persistence
}

export interface SessionStore {
  /** Returns `null` when there is no usable session. Corrupted data is removed. */
  read: () => StoredSession | null
  /** Replaces any previous session */
  write: (session: StoredSession) => void
  clear: () => void
}

/** Same keys as before the refactor (useAuth.ts / useOtp.ts / middleware/auth.ts) */
export const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  EXPIRES_IN: 'expires_in',
  USER: 'user'
} as const

const ALL_KEYS = Object.values(STORAGE_KEYS)

const storageFor = (persistence: Persistence, local: Storage, session: Storage) =>
  persistence === 'local' ? local : session

export function createBrowserSessionStore(
  local: Storage = window.localStorage,
  session: Storage = window.sessionStorage
): SessionStore {
  const get = (key: string) => local.getItem(key) || session.getItem(key)
  const removeEverywhere = () => {
    for (const key of ALL_KEYS) {
      local.removeItem(key)
      session.removeItem(key)
    }
  }

  return {
    read() {
      const accessToken = get(STORAGE_KEYS.TOKEN)
      if (!accessToken) return null

      const rawUser = get(STORAGE_KEYS.USER)
      let user: unknown
      try {
        user = rawUser ? JSON.parse(rawUser) : null
      } catch {
        user = null
      }
      if (typeof user !== 'object' || user === null) {
        // Token without a readable user: treat as no session and clean up.
        removeEverywhere()
        return null
      }

      const expiresRaw = get(STORAGE_KEYS.EXPIRES_IN)
      const expiresIn = expiresRaw !== null && expiresRaw !== '' && Number.isFinite(Number(expiresRaw)) ? Number(expiresRaw) : null

      return {
        accessToken,
        refreshToken: get(STORAGE_KEYS.REFRESH_TOKEN),
        expiresIn,
        user,
        persistence: local.getItem(STORAGE_KEYS.TOKEN) ? 'local' : 'session'
      }
    },

    write(s) {
      // Remove from BOTH first: reads prefer localStorage, so a stale copy there would shadow the new session.
      removeEverywhere()
      const target = storageFor(s.persistence, local, session)
      target.setItem(STORAGE_KEYS.TOKEN, s.accessToken)
      if (s.refreshToken) target.setItem(STORAGE_KEYS.REFRESH_TOKEN, s.refreshToken)
      if (s.expiresIn !== null) target.setItem(STORAGE_KEYS.EXPIRES_IN, String(s.expiresIn))
      target.setItem(STORAGE_KEYS.USER, JSON.stringify(s.user))
    },

    clear: removeEverywhere
  }
}
