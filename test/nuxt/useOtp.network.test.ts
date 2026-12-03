import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { useOtp } from '~/composables/useOtp'
import { BASE_URL, httpError, installFetch, readStored, sessionResponse } from './utils/mockBackend'
import { resetAuthState } from './utils/resetAuthState'
import { withSetup } from './utils/withSetup'

mockNuxtImport('$fetch', async () => (await import('./utils/mockBackend')).fetchProxy)

/** Characterization tests for the OTP network paths (#21 verify-otp, #22 resend-otp). */

beforeEach(() => {
  vi.useFakeTimers()
  resetAuthState()
})
afterEach(() => vi.useRealTimers())

const mount = () => {
  const { result, unmount } = withSetup(() => useOtp('sekolah.baru@simas.id'))
  return { otp: result, unmount }
}

describe('useOtp.verify (#21)', () => {
  it('posts email + otp_code and stores the session in sessionStorage only', async () => {
    const { calls } = installFetch(() => ({ data: sessionResponse('admin_sekolah') }))
    const { otp, unmount } = mount()
    otp.otpCode.value = 'A3B9C1'
    const result = await otp.verify()

    expect(result).toEqual({ success: true })
    expect(calls[0]!.method).toBe('POST')
    expect(calls[0]!.url).toBe(`${BASE_URL}/api/v1/schools/invitation/verify-otp`)
    expect(calls[0]!.body).toEqual({ email: 'sekolah.baru@simas.id', otp_code: 'A3B9C1' })
    expect(calls[0]!.headers.authorization).toBeUndefined()
    expect(readStored(sessionStorage)).toEqual({
      auth_token: 'access-1',
      refresh_token: 'refresh-1',
      expires_in: '900',
      user: JSON.stringify(sessionResponse('admin_sekolah').user)
    })
    expect(localStorage.getItem('auth_token')).toBeNull()
    unmount()
  })

  it('fails when the response has no token', async () => {
    installFetch(() => ({ data: { ...sessionResponse(), access_token: undefined } }))
    const { otp, unmount } = mount()
    otp.otpCode.value = 'A3B9C1'
    const result = await otp.verify()

    expect(result).toEqual({ success: false, error: 'Token tidak ditemukan' })
    expect(sessionStorage.getItem('auth_token')).toBeNull()
    unmount()
  })

  it.each([
    ['invalid_otp', 'Kode salah, coba lagi'],
    ['otp_expired', 'Kode sudah kadaluarsa']
  ])('400 %s shows its message', async (code, text) => {
    installFetch(() => { throw httpError(400, { code, message: 'raw' }) })
    const { otp, unmount } = mount()
    otp.otpCode.value = 'A3B9C1'
    const result = await otp.verify()

    expect(result).toEqual({ success: false, error: text })
    expect(otp.error.value).toBe(text)
    unmount()
  })

  it('400 with another code shows the backend message, else a default', async () => {
    installFetch(() => { throw httpError(400, { code: 'x', message: 'Kode ditolak' }) })
    const a = mount()
    a.otp.otpCode.value = 'A3B9C1'
    expect((await a.otp.verify()).error).toBe('Kode ditolak')
    a.unmount()

    installFetch(() => { throw httpError(400) })
    const b = mount()
    b.otp.otpCode.value = 'A3B9C1'
    expect((await b.otp.verify()).error).toBe('Kode OTP tidak valid')
    b.unmount()
  })

  it('other failures show the generic verify error and reset loading', async () => {
    installFetch(() => { throw httpError(500) })
    const { otp, unmount } = mount()
    otp.otpCode.value = 'A3B9C1'
    const result = await otp.verify()

    expect(result).toEqual({ success: false, error: 'Terjadi kesalahan saat memverifikasi' })
    expect(otp.isVerifying.value).toBe(false)
    unmount()
  })
})

describe('useOtp.resend (#22)', () => {
  it('posts the email and restarts the countdown', async () => {
    const { calls } = installFetch(() => ({ data: { message: 'verification_code_sent', expires_in: 180 } }))
    const { otp, unmount } = mount()
    otp.startCountdown()
    vi.advanceTimersByTime(61_000)
    expect(otp.isResendDisabled.value).toBe(false)

    const result = await otp.resend()

    expect(result).toEqual({ success: true })
    expect(calls[0]!.method).toBe('POST')
    expect(calls[0]!.url).toBe(`${BASE_URL}/api/v1/schools/invitation/resend-otp`)
    expect(calls[0]!.body).toEqual({ email: 'sekolah.baru@simas.id' })
    expect(otp.countdown.value).toBe(180)
    unmount()
  })

  it('any failure (including 429) shows the same message', async () => {
    installFetch(() => { throw httpError(429, { code: 'rate_limited', message: 'raw' }) })
    const { otp, unmount } = mount()
    otp.startCountdown()
    vi.advanceTimersByTime(61_000)
    const result = await otp.resend()

    expect(result).toEqual({ success: false, error: 'Gagal mengirim kode OTP' })
    unmount()
  })
})
