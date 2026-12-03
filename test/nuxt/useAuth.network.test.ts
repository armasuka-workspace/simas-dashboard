import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { useAuth } from '~/composables/useAuth'
import { useSession } from '~/composables/useSession'
import { BASE_URL, httpError, installFetch, readStored, sessionResponse } from './utils/mockBackend'
import { resetAuthState } from './utils/resetAuthState'

const { navigateToMock } = vi.hoisted(() => ({ navigateToMock: vi.fn() }))
mockNuxtImport('navigateTo', () => navigateToMock)
mockNuxtImport('$fetch', async () => (await import('./utils/mockBackend')).fetchProxy)

/**
 * Characterization tests: pin down what login / update-password / logout do today
 * (requests sent, storage written, navigation, user-facing messages).
 * They must stay green through the migration to the API client.
 */

const fillAs = (role: 'super_admin' | 'admin_sekolah' | 'tenaga_pendidik', identifier: string, remember = false) => {
  const auth = useAuth()
  auth.setRole(role)
  auth.form.identifier = identifier
  auth.form.password = 'Rahasia1!'
  auth.form.rememberMe = remember
  return auth
}

beforeEach(() => {
  resetAuthState()
  navigateToMock.mockReset()
})

describe('useAuth.login: request', () => {
  it('super_admin posts email to /auth/central/login', async () => {
    const { calls } = installFetch(() => ({ data: sessionResponse('super_admin') }))
    await fillAs('super_admin', 'admin@simas.id').login()

    expect(calls).toHaveLength(1)
    expect(calls[0]!.method).toBe('POST')
    expect(calls[0]!.url).toBe(`${BASE_URL}/auth/central/login`)
    expect(calls[0]!.body).toEqual({ email: 'admin@simas.id', password: 'Rahasia1!', remember_me: false })
    expect(calls[0]!.headers.authorization).toBeUndefined()
  })

  it('admin_sekolah posts identifier to /auth/internal/login (no /api/v1 prefix)', async () => {
    const { calls } = installFetch(() => ({ data: sessionResponse('admin_sekolah') }))
    await fillAs('admin_sekolah', 'admin@sekolah.id').login()

    expect(calls[0]!.url).toBe(`${BASE_URL}/auth/internal/login`)
    expect(calls[0]!.body).toEqual({ identifier: 'admin@sekolah.id', password: 'Rahasia1!', remember_me: false })
  })

  it('tenaga_pendidik posts the NIP as identifier', async () => {
    const { calls } = installFetch(() => ({ data: sessionResponse('tenaga_pendidik') }))
    await fillAs('tenaga_pendidik', '123456789012345678').login()

    expect(calls[0]!.url).toBe(`${BASE_URL}/auth/internal/login`)
    expect(calls[0]!.body).toMatchObject({ identifier: '123456789012345678' })
  })

  it('does not call the backend when validation fails', async () => {
    const { calls } = installFetch(() => ({ data: {} }))
    const result = await fillAs('admin_sekolah', 'bukan-email').login()

    expect(result).toEqual({ success: false, error: 'Validasi gagal' })
    expect(calls).toHaveLength(0)
  })
})

describe('useAuth.login: success', () => {
  it('stores the session in sessionStorage by default and navigates by role', async () => {
    installFetch(() => ({ data: sessionResponse('admin_sekolah') }))
    const result = await fillAs('admin_sekolah', 'admin@sekolah.id').login()

    expect(result).toEqual({ success: true })
    expect(readStored(sessionStorage)).toEqual({
      auth_token: 'access-1',
      refresh_token: 'refresh-1',
      expires_in: '900',
      user: JSON.stringify(sessionResponse('admin_sekolah').user)
    })
    expect(readStored(localStorage)).toEqual({ auth_token: null, refresh_token: null, expires_in: null, user: null })
    expect(navigateToMock).toHaveBeenCalledWith('/admin-sekolah/dashboard')
  })

  it('stores the session in localStorage when "remember me" is on', async () => {
    installFetch(() => ({ data: sessionResponse('super_admin') }))
    await fillAs('super_admin', 'admin@simas.id', true).login()

    expect(localStorage.getItem('auth_token')).toBe('access-1')
    expect(sessionStorage.getItem('auth_token')).toBeNull()
    expect(navigateToMock).toHaveBeenCalledWith('/super-admin/dashboard')
  })

  it.each([
    ['super_admin', '/super-admin/dashboard'],
    ['admin_sekolah', '/admin-sekolah/dashboard'],
    ['tenaga_pendidik', '/guru/dashboard']
  ] as const)('%s lands on %s', async (role, path) => {
    installFetch(() => ({ data: sessionResponse(role) }))
    await fillAs(role, role === 'tenaga_pendidik' ? '1234567890123456' : 'a@b.id').login()
    expect(navigateToMock).toHaveBeenCalledWith(path)
  })

  it('fails with a message when the response has no token', async () => {
    installFetch(() => ({ data: { ...sessionResponse(), access_token: undefined } }))
    const auth = fillAs('admin_sekolah', 'admin@sekolah.id')
    const result = await auth.login()

    expect(result).toEqual({ success: false, error: 'Token tidak ditemukan' })
    expect(auth.errors.value.identifier).toBe('Token tidak ditemukan dalam response')
    expect(localStorage.getItem('auth_token')).toBeNull()
    expect(sessionStorage.getItem('auth_token')).toBeNull()
    expect(navigateToMock).not.toHaveBeenCalled()
  })
})

describe('useAuth.login: HTTP 202 force password update', () => {
  it('returns a separate outcome and stores NO session', async () => {
    installFetch(() => ({
      status: 202,
      data: { account_state: 'force_password_update', expires_in: 300, temp_token: 'temp-xyz' }
    }))
    const result = await fillAs('tenaga_pendidik', '1234567890123456').login()

    expect(result).toEqual({
      success: false,
      forcePasswordUpdate: true,
      tempToken: 'temp-xyz',
      error: 'Anda harus mengganti kata sandi terlebih dahulu'
    })
    expect(readStored(localStorage)).toEqual({ auth_token: null, refresh_token: null, expires_in: null, user: null })
    expect(readStored(sessionStorage)).toEqual({ auth_token: null, refresh_token: null, expires_in: null, user: null })
    expect(navigateToMock).toHaveBeenCalledWith({ path: '/auth/update-password', query: { token: 'temp-xyz' } })
  })
})

describe('useAuth.login: errors', () => {
  it('401 shows the wrong-credentials message on the password field', async () => {
    installFetch(() => { throw httpError(401, { code: 'x', message: 'ignored' }) })
    const auth = fillAs('admin_sekolah', 'admin@sekolah.id')
    const result = await auth.login()

    expect(result).toEqual({ success: false, error: 'Email atau kata sandi tidak sesuai' })
    expect(auth.errors.value.password).toBe('Email atau kata sandi tidak sesuai')
  })

  it('403 shows the no-access message on the identifier field', async () => {
    installFetch(() => { throw httpError(403, { code: 'x', message: 'ignored' }) })
    const auth = fillAs('admin_sekolah', 'admin@sekolah.id')
    const result = await auth.login()

    expect(result).toEqual({ success: false, error: 'Akun tidak memiliki akses' })
    expect(auth.errors.value.identifier).toBe('Akun tidak memiliki akses')
  })

  it('other errors show the backend message when there is one', async () => {
    installFetch(() => { throw httpError(429, { code: 'rate_limited', message: 'Terlalu banyak percobaan' }) })
    const auth = fillAs('admin_sekolah', 'admin@sekolah.id')
    const result = await auth.login()

    expect(result).toEqual({ success: false, error: 'Terlalu banyak percobaan' })
    expect(auth.errors.value.identifier).toBe('Terlalu banyak percobaan')
  })

  it('other errors fall back to the underlying error message', async () => {
    installFetch(() => { throw httpError(500, undefined, 'boom') })
    const result = await fillAs('admin_sekolah', 'admin@sekolah.id').login()
    expect(result).toEqual({ success: false, error: 'boom' })
  })

  it('resets isLoading after a failure', async () => {
    installFetch(() => { throw httpError(401) })
    const auth = fillAs('admin_sekolah', 'admin@sekolah.id')
    await auth.login()
    expect(auth.isLoading.value).toBe(false)
  })
})

describe('useAuth.updatePassword', () => {
  const run = (auth = useAuth()) => auth.updatePassword('temp-xyz', 'Lama1!aa', 'Baru1!aaa', 'Baru1!aaa')

  it('rejects mismatching confirmation without calling the backend', async () => {
    const { calls } = installFetch(() => ({ data: {} }))
    const result = await useAuth().updatePassword('temp-xyz', 'a', 'b', 'c')

    expect(result).toEqual({ success: false, error: 'Konfirmasi kata sandi tidak cocok' })
    expect(calls).toHaveLength(0)
  })

  it('sends PUT with the TEMP token as Bearer and the three password fields', async () => {
    const { calls } = installFetch(() => ({ data: sessionResponse('tenaga_pendidik') }))
    await run()

    expect(calls[0]!.method).toBe('PUT')
    expect(calls[0]!.url).toBe(`${BASE_URL}/auth/internal/update-password`)
    expect(calls[0]!.headers.authorization).toBe('Bearer temp-xyz')
    expect(calls[0]!.body).toEqual({
      old_password: 'Lama1!aa',
      new_password: 'Baru1!aaa',
      confirm_password: 'Baru1!aaa'
    })
  })

  it('stores the new session in sessionStorage and navigates by role', async () => {
    installFetch(() => ({ data: sessionResponse('tenaga_pendidik') }))
    const result = await run()

    expect(result).toEqual({ success: true })
    expect(sessionStorage.getItem('auth_token')).toBe('access-1')
    expect(localStorage.getItem('auth_token')).toBeNull()
    expect(navigateToMock).toHaveBeenCalledWith('/guru/dashboard')
  })

  it('never stores the temp token as an access token', async () => {
    installFetch(() => ({ data: sessionResponse('tenaga_pendidik') }))
    await run()
    expect(sessionStorage.getItem('auth_token')).not.toBe('temp-xyz')
  })

  it('returns the backend message on failure', async () => {
    installFetch(() => { throw httpError(400, { code: 'weak', message: 'Password terlalu lemah' }) })
    const result = await run()
    expect(result).toEqual({ success: false, error: 'Password terlalu lemah' })
  })
})

describe('useAuth session accessors', () => {
  it('getToken / getUser / isAuthenticated read the stored session', () => {
    sessionStorage.setItem('auth_token', 'tok')
    sessionStorage.setItem('user', JSON.stringify({ id: '1', name: 'Budi', role: 'tenaga_pendidik' }))
    useSession().hydrate(true) // storage was written behind the app's back, so re-read it
    const auth = useAuth()

    expect(auth.getToken()).toBe('tok')
    expect(auth.getUser()).toMatchObject({ name: 'Budi', role: 'tenaga_pendidik' })
    expect(auth.isAuthenticated.value).toBe(true)
  })

  it('reports no session when storage is empty', () => {
    const auth = useAuth()
    expect(auth.getToken()).toBeNull()
    expect(auth.getUser()).toBeNull()
  })

  it('logout clears both storages and goes to /auth/login', () => {
    for (const s of [localStorage, sessionStorage]) {
      s.setItem('auth_token', 't')
      s.setItem('refresh_token', 'r')
      s.setItem('expires_in', '1')
      s.setItem('user', '{}')
    }
    useAuth().logout()

    expect(readStored(localStorage)).toEqual({ auth_token: null, refresh_token: null, expires_in: null, user: null })
    expect(readStored(sessionStorage)).toEqual({ auth_token: null, refresh_token: null, expires_in: null, user: null })
    expect(navigateToMock).toHaveBeenCalledWith('/auth/login')
  })
})
