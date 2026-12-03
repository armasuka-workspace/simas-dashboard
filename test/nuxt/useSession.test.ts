import { beforeEach, describe, expect, it } from 'vitest'
import { createBrowserSessionStore } from '~/api/core/session-store'
import type { StoredSession } from '~/api/core/session-store'
import { useSession } from '~/composables/useSession'
import { readStored, sessionResponse } from './utils/mockBackend'
import { resetAuthState } from './utils/resetAuthState'

const empty = { auth_token: null, refresh_token: null, expires_in: null, user: null }

beforeEach(() => {
  resetAuthState()
})

describe('session store (browser storage, legacy keys)', () => {
  const stored: StoredSession = {
    accessToken: 'a1',
    refreshToken: 'r1',
    expiresIn: 900,
    user: { id: '1', role: 'admin_sekolah' },
    persistence: 'session'
  }

  it('writes the same four keys the app has always used', () => {
    createBrowserSessionStore().write(stored)
    expect(readStored(sessionStorage)).toEqual({
      auth_token: 'a1',
      refresh_token: 'r1',
      expires_in: '900',
      user: JSON.stringify(stored.user)
    })
    expect(readStored(localStorage)).toEqual(empty)
  })

  it('reads a session written by the previous implementation (existing logins survive)', () => {
    localStorage.setItem('auth_token', 'old-token')
    localStorage.setItem('refresh_token', 'old-refresh')
    localStorage.setItem('expires_in', '3600')
    localStorage.setItem('user', JSON.stringify({ id: '9', name: 'Lama', role: 'super_admin' }))

    expect(createBrowserSessionStore().read()).toEqual({
      accessToken: 'old-token',
      refreshToken: 'old-refresh',
      expiresIn: 3600,
      user: { id: '9', name: 'Lama', role: 'super_admin' },
      persistence: 'local'
    })
  })

  it('writing to one storage removes the other, so a stale copy cannot shadow the new session', () => {
    const store = createBrowserSessionStore()
    store.write({ ...stored, accessToken: 'stale', persistence: 'local' })
    store.write({ ...stored, accessToken: 'fresh', persistence: 'session' })

    expect(localStorage.getItem('auth_token')).toBeNull()
    expect(store.read()?.accessToken).toBe('fresh')
  })

  it('treats a token with a corrupted user as no session and cleans up', () => {
    sessionStorage.setItem('auth_token', 'tok')
    sessionStorage.setItem('user', '{not json')

    expect(createBrowserSessionStore().read()).toBeNull()
    expect(readStored(sessionStorage)).toEqual(empty)
  })

  it('treats a missing user or a missing token as no session', () => {
    sessionStorage.setItem('auth_token', 'tok')
    expect(createBrowserSessionStore().read()).toBeNull()
    sessionStorage.clear()
    sessionStorage.setItem('user', '{}')
    expect(createBrowserSessionStore().read()).toBeNull()
  })

  it('skips optional values that are absent', () => {
    createBrowserSessionStore().write({ ...stored, refreshToken: null, expiresIn: null })
    expect(readStored(sessionStorage)).toMatchObject({ refresh_token: null, expires_in: null })
  })
})

describe('useSession', () => {
  it('starts empty', () => {
    const s = useSession()
    expect(s.isAuthenticated.value).toBe(false)
    expect(s.getAccessToken()).toBeNull()
    expect(s.summary.value).toBeNull()
  })

  it('apply() stores a SessionResponse and exposes user, role and token', () => {
    const s = useSession()
    expect(s.apply(sessionResponse('tenaga_pendidik'), { persistence: 'session' })).toBe(true)

    expect(s.isAuthenticated.value).toBe(true)
    expect(s.getAccessToken()).toBe('access-1')
    expect(s.role.value).toBe('tenaga_pendidik')
    expect(s.user.value).toMatchObject({ id: 'u1' })
    expect(s.summary.value).toEqual({ role: 'tenaga_pendidik' })
    expect(sessionStorage.getItem('auth_token')).toBe('access-1')
  })

  it('apply() with persistence "local" uses localStorage', () => {
    useSession().apply(sessionResponse(), { persistence: 'local' })
    expect(localStorage.getItem('auth_token')).toBe('access-1')
    expect(sessionStorage.getItem('auth_token')).toBeNull()
  })

  it('apply() refuses (and stores nothing) when there is no access token or no user', () => {
    const s = useSession()
    expect(s.apply({ ...sessionResponse(), access_token: '' }, { persistence: 'session' })).toBe(false)
    expect(s.apply({ ...sessionResponse(), user: undefined } as never, { persistence: 'session' })).toBe(false)

    expect(s.isAuthenticated.value).toBe(false)
    expect(readStored(sessionStorage)).toEqual(empty)
  })

  it('apply() still accepts the legacy `token` field', () => {
    const s = useSession()
    expect(s.apply({ ...sessionResponse(), access_token: '', token: 'legacy' }, { persistence: 'session' })).toBe(true)
    expect(s.getAccessToken()).toBe('legacy')
  })

  it('a role the app does not know gives no role', () => {
    const s = useSession()
    s.apply(sessionResponse('wali_murid'), { persistence: 'session' })
    expect(s.role.value).toBeNull()
    expect(s.summary.value).toEqual({ role: null })
  })

  it('clear() removes the session from memory and from both storages', () => {
    const s = useSession()
    s.apply(sessionResponse(), { persistence: 'local' })
    s.clear('expired')

    expect(s.isAuthenticated.value).toBe(false)
    expect(readStored(localStorage)).toEqual(empty)
    expect(readStored(sessionStorage)).toEqual(empty)
  })

  it('logout() clears locally (the contract has no logout endpoint)', async () => {
    const s = useSession()
    s.apply(sessionResponse(), { persistence: 'session' })
    await s.logout()
    expect(s.isAuthenticated.value).toBe(false)
  })

  it('hydrate(true) re-reads storage changed elsewhere (another tab)', () => {
    const s = useSession()
    localStorage.setItem('auth_token', 'from-other-tab')
    localStorage.setItem('user', JSON.stringify({ id: '2', role: 'super_admin' }))
    s.hydrate(true)
    expect(s.getAccessToken()).toBe('from-other-tab')

    localStorage.clear()
    s.hydrate(true)
    expect(s.isAuthenticated.value).toBe(false)
  })

  it('shares one session between callers', () => {
    useSession().apply(sessionResponse('admin_sekolah'), { persistence: 'session' })
    expect(useSession().role.value).toBe('admin_sekolah')
  })
})
