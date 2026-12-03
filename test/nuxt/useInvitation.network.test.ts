import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { useInvitation } from '~/composables/useInvitation'
import { BASE_URL, httpError, installFetch } from './utils/mockBackend'
import { resetAuthState } from './utils/resetAuthState'

const { navigateToMock } = vi.hoisted(() => ({ navigateToMock: vi.fn() }))
mockNuxtImport('navigateTo', () => navigateToMock)
mockNuxtImport('$fetch', async () => (await import('./utils/mockBackend')).fetchProxy)

/** Characterization tests for the invitation network paths (#19 validate, #20 register). */

beforeEach(() => {
  resetAuthState()
  navigateToMock.mockReset()
})

const fillValid = (inv: ReturnType<typeof useInvitation>) => {
  inv.form.schoolName = 'SD Negeri 1 Baru'
  inv.form.whatsapp = '0812-3456-7890'
  inv.form.email = 'sekolah.baru@simas.id'
  inv.form.password = 'Rahasia1!'
  inv.form.confirmPassword = 'Rahasia1!'
  inv.form.agreeTerms = true
  inv.form.agreePrivacy = true
}

describe('useInvitation.validateToken (#19)', () => {
  it('GETs /api/v1/schools/invitation/validate with the token as query, no auth header', async () => {
    const { calls } = installFetch(() => ({ data: { valid: true, email: 'a@b.id', name: 'X' } }))
    await useInvitation().validateToken('tok-1')

    expect(calls[0]!.method).toBe('GET')
    expect(calls[0]!.url).toBe(`${BASE_URL}/api/v1/schools/invitation/validate`)
    expect(calls[0]!.query).toEqual({ token: 'tok-1' })
    expect(calls[0]!.headers.authorization).toBeUndefined()
  })

  it('pre-fills the email and clears loading on success', async () => {
    installFetch(() => ({ data: { valid: true, email: 'sekolah.baru@simas.id', name: 'Admin' } }))
    const inv = useInvitation()
    const ok = await inv.validateToken('tok-1')

    expect(ok).toBe(true)
    expect(inv.form.email).toBe('sekolah.baru@simas.id')
    expect(inv.invitation.value?.name).toBe('Admin')
    expect(inv.isValidating.value).toBe(false)
  })

  it('treats valid:false as an invalid link', async () => {
    installFetch(() => ({ data: { valid: false, email: '', name: '' } }))
    const inv = useInvitation()

    expect(await inv.validateToken('tok-1')).toBe(false)
    expect(inv.invitationError.value).toBe('Link undangan tidak valid atau sudah kadaluarsa')
  })

  it.each([400, 404])('%i uses the backend message when present', async (status) => {
    installFetch(() => { throw httpError(status, { code: 'x', message: 'Token kadaluarsa' }) })
    const inv = useInvitation()

    expect(await inv.validateToken('tok-1')).toBe(false)
    expect(inv.invitationError.value).toBe('Token kadaluarsa')
  })

  it('400 without a message uses the default text', async () => {
    installFetch(() => { throw httpError(400) })
    const inv = useInvitation()
    await inv.validateToken('tok-1')
    expect(inv.invitationError.value).toBe('Link undangan tidak valid atau sudah kadaluarsa')
  })

  it('other failures say validation failed', async () => {
    installFetch(() => { throw httpError(500) })
    const inv = useInvitation()
    await inv.validateToken('tok-1')
    expect(inv.invitationError.value).toBe('Gagal memvalidasi link undangan')
  })
})

describe('useInvitation.register (#20)', () => {
  const setup = (handler: Parameters<typeof installFetch>[0]) => {
    const fake = installFetch(handler)
    const inv = useInvitation()
    fillValid(inv)
    return { inv, ...fake }
  }

  it('does nothing while the form is invalid', async () => {
    const { calls } = installFetch(() => ({ data: {} }))
    const result = await useInvitation().register()

    expect(result).toEqual({ success: false, error: 'Validasi gagal' })
    expect(calls).toHaveLength(0)
  })

  it('POSTs the full payload with a normalized WhatsApp number', async () => {
    const { inv, calls } = setup(() => ({ status: 201, data: { message: 'verification_code_sent' } }))
    await inv.validateToken('tok-1').catch(() => undefined)
    calls.length = 0
    const result = await inv.register()

    expect(result).toEqual({ success: true })
    expect(calls[0]!.method).toBe('POST')
    expect(calls[0]!.url).toBe(`${BASE_URL}/api/v1/schools/invitation/register`)
    expect(calls[0]!.headers.authorization).toBeUndefined()
    expect(calls[0]!.body).toEqual({
      token: 'tok-1',
      email: 'sekolah.baru@simas.id',
      password: 'Rahasia1!',
      school_name: 'SD Negeri 1 Baru',
      no_whatsapp: '081234567890',
      pernyataan_perwakilan: true,
      setuju_syarat_ketentuan: true
    })
  })

  it.each([
    ['invalid_invitation', 'general', 'Link undangan tidak valid atau sudah kadaluarsa'],
    ['email_mismatch', 'general', 'Email tidak cocok dengan email undangan'],
    ['password_mismatch', 'confirmPassword', 'Konfirmasi kata sandi tidak cocok'],
    ['weak_password', 'password', 'Kata sandi tidak memenuhi ketentuan keamanan']
  ] as const)('400 %s maps to the %s error', async (code, field, text) => {
    const { inv } = setup(() => { throw httpError(400, { code, message: 'raw' }) })
    const result = await inv.register()

    expect(result.success).toBe(false)
    expect(result.error).toBe(text)
    expect(inv.errors[field]).toBe(text)
  })

  it('400 with an unknown code shows the backend message', async () => {
    const { inv } = setup(() => { throw httpError(400, { code: 'other', message: 'Nomor tidak valid' }) })
    await inv.register()
    expect(inv.errors.general).toBe('Nomor tidak valid')
  })

  it('400 without a message shows the default text', async () => {
    const { inv } = setup(() => { throw httpError(400) })
    await inv.register()
    expect(inv.errors.general).toBe('Data yang dimasukkan tidak valid')
  })

  it('409 says the account already exists', async () => {
    const { inv } = setup(() => { throw httpError(409, { code: 'c', message: 'raw' }) })
    await inv.register()
    expect(inv.errors.general).toBe('Akun dengan email ini sudah terdaftar')
  })

  it('other failures show the generic registration error', async () => {
    const { inv } = setup(() => { throw httpError(500) })
    const result = await inv.register()

    expect(result).toEqual({ success: false, error: 'Terjadi kesalahan saat mendaftarkan akun' })
    expect(inv.isRegistering.value).toBe(false)
  })
})
