import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { tokenFromLink, useSekolahInvitation } from '~/composables/useSekolahInvitation'
import { useSession } from '~/composables/useSession'
import { BASE_URL, httpError, installFetch } from './utils/mockBackend'
import { resetAuthState } from './utils/resetAuthState'

mockNuxtImport('$fetch', async () => (await import('./utils/mockBackend')).fetchProxy)

const { navigateToMock } = vi.hoisted(() => ({ navigateToMock: vi.fn() }))
mockNuxtImport('navigateTo', () => navigateToMock)

/** Characterization tests for #12 (Super Admin creates a school invitation). */

const data = { email: 'sekolah.baru@simas.id', name: 'Admin Sekolah Baru' }
const contractResponse = {
  message: 'Undangan registrasi sekolah berhasil dibuat',
  email: data.email,
  link: 'https://frontend.example/register-sekolah?token=inv-1',
  expired_in_days: 7
}

beforeEach(() => {
  resetAuthState()
  navigateToMock.mockReset()
})

const loginAsSuperAdmin = () => {
  sessionStorage.setItem('auth_token', 'access-1')
  sessionStorage.setItem('user', JSON.stringify({ id: '1', name: 'SA', role: 'super_admin' }))
  useSession().hydrate(true) // storage was written behind the app's back, so re-read it
}

describe('useSekolahInvitation.generateInvitation', () => {
  it('stops with a message, and no request, when there is no token', async () => {
    const { calls } = installFetch(() => ({ data: contractResponse }))
    const inv = useSekolahInvitation()
    const result = await inv.generateInvitation(data)

    expect(result).toBeNull()
    expect(inv.error.value).toBe('Token tidak ditemukan. Silakan login ulang.')
    expect(calls).toHaveLength(0)
    expect(inv.isLoading.value).toBe(false)
  })

  it('POSTs to /api/v1/admin/schools/invitation with the Bearer access token', async () => {
    loginAsSuperAdmin()
    const { calls } = installFetch(() => ({ status: 201, data: contractResponse }))
    const inv = useSekolahInvitation()
    const result = await inv.generateInvitation(data)

    expect(calls[0]!.method).toBe('POST')
    expect(calls[0]!.url).toBe(`${BASE_URL}/api/v1/admin/schools/invitation`)
    expect(calls[0]!.headers.authorization).toBe('Bearer access-1')
    expect(calls[0]!.body).toEqual(data)
    expect(result).toEqual(contractResponse)
    expect(inv.invitationResult.value).toEqual(contractResponse)
    expect(inv.error.value).toBeNull()
  })

  it('401 says the session expired', async () => {
    loginAsSuperAdmin()
    installFetch(() => { throw httpError(401) })
    const inv = useSekolahInvitation()

    expect(await inv.generateInvitation(data)).toBeNull()
    expect(inv.error.value).toBe('Sesi habis. Silakan login ulang.')
  })

  it('401 also ends the session and sends the user to login (no refresh endpoint exists yet, G1)', async () => {
    loginAsSuperAdmin()
    installFetch(() => { throw httpError(401) })
    await useSekolahInvitation().generateInvitation(data)

    expect(useSession().isAuthenticated.value).toBe(false)
    expect(sessionStorage.getItem('auth_token')).toBeNull()
    expect(navigateToMock).toHaveBeenCalledWith('/auth/login')
  })

  it('403 keeps the session (valid session, wrong role)', async () => {
    loginAsSuperAdmin()
    installFetch(() => { throw httpError(403) })
    await useSekolahInvitation().generateInvitation(data)

    expect(useSession().isAuthenticated.value).toBe(true)
    expect(navigateToMock).not.toHaveBeenCalled()
  })

  it('403 says there is no access', async () => {
    loginAsSuperAdmin()
    installFetch(() => { throw httpError(403) })
    const inv = useSekolahInvitation()
    await inv.generateInvitation(data)
    expect(inv.error.value).toBe('Anda tidak memiliki akses untuk fitur ini.')
  })

  it('other errors show the backend message, else the underlying message', async () => {
    loginAsSuperAdmin()
    installFetch(() => { throw httpError(409, { code: 'c', message: 'Email sudah diundang' }) })
    const a = useSekolahInvitation()
    await a.generateInvitation(data)
    expect(a.error.value).toBe('Email sudah diundang')

    installFetch(() => { throw httpError(500, undefined, 'boom') })
    const b = useSekolahInvitation()
    await b.generateInvitation(data)
    expect(b.error.value).toBe('boom')
  })

  it('reset() clears error and result', async () => {
    loginAsSuperAdmin()
    installFetch(() => ({ status: 201, data: contractResponse }))
    const inv = useSekolahInvitation()
    await inv.generateInvitation(data)
    inv.reset()

    expect(inv.invitationResult.value).toBeNull()
    expect(inv.error.value).toBeNull()
  })
})

describe('tokenFromLink', () => {
  it('reads the token query parameter of the link in the contract response', () => {
    expect(tokenFromLink(contractResponse.link)).toBe('inv-1')
  })

  it('gives an empty string for a missing or malformed link', () => {
    expect(tokenFromLink(undefined)).toBe('')
    expect(tokenFromLink('not a url')).toBe('')
    expect(tokenFromLink('https://x.test/register-sekolah')).toBe('')
  })
})
