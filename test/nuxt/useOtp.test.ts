import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useOtp } from '~/composables/useOtp'
import { withSetup } from './utils/withSetup'

describe('useOtp countdown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts at 03:00 with resend disabled', () => {
    const { result: otp, unmount } = withSetup(() => useOtp('a@b.id'))
    expect(otp.countdown.value).toBe(180)
    expect(otp.formattedTime.value).toBe('03:00')
    expect(otp.isResendDisabled.value).toBe(true)
    unmount()
  })

  it('counts down every second and formats mm:ss', () => {
    const { result: otp, unmount } = withSetup(() => useOtp('a@b.id'))
    otp.startCountdown()
    vi.advanceTimersByTime(1000)
    expect(otp.countdown.value).toBe(179)
    expect(otp.formattedTime.value).toBe('02:59')
    vi.advanceTimersByTime(69_000)
    expect(otp.countdown.value).toBe(110)
    expect(otp.formattedTime.value).toBe('01:50')
    unmount()
  })

  it('enables resend after 60 seconds', () => {
    const { result: otp, unmount } = withSetup(() => useOtp('a@b.id'))
    otp.startCountdown()
    vi.advanceTimersByTime(59_000)
    expect(otp.isResendDisabled.value).toBe(true)
    vi.advanceTimersByTime(1000)
    expect(otp.isResendDisabled.value).toBe(false)
    unmount()
  })

  it('stops at 00:00 and never goes negative', () => {
    const { result: otp, unmount } = withSetup(() => useOtp('a@b.id'))
    otp.startCountdown()
    vi.advanceTimersByTime(300_000)
    expect(otp.countdown.value).toBe(0)
    expect(otp.formattedTime.value).toBe('00:00')
    expect(vi.getTimerCount()).toBe(0)
    unmount()
  })

  it('startCountdown restarts from 03:00', () => {
    const { result: otp, unmount } = withSetup(() => useOtp('a@b.id'))
    otp.startCountdown()
    vi.advanceTimersByTime(90_000)
    otp.startCountdown()
    expect(otp.countdown.value).toBe(180)
    expect(vi.getTimerCount()).toBe(1)
    unmount()
  })

  it('stopCountdown and unmount clear the timer', () => {
    const { result: otp, unmount } = withSetup(() => useOtp('a@b.id'))
    otp.startCountdown()
    otp.stopCountdown()
    expect(vi.getTimerCount()).toBe(0)
    otp.startCountdown()
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('useOtp.verify validation', () => {
  it.each(['', '12345', '1234567'])('rejects a code of length %#', async (code) => {
    const { result: otp, unmount } = withSetup(() => useOtp('a@b.id'))
    otp.otpCode.value = code
    // Fails before any network call, so no backend is needed.
    await expect(otp.verify()).resolves.toEqual({ success: false, error: 'Masukkan 6 karakter kode OTP' })
    expect(otp.error.value).toBe('Masukkan 6 karakter kode OTP')
    expect(otp.isVerifying.value).toBe(false)
    unmount()
  })

  it('clearError resets the error', () => {
    const { result: otp, unmount } = withSetup(() => useOtp('a@b.id'))
    otp.error.value = 'boom'
    otp.clearError()
    expect(otp.error.value).toBeNull()
    unmount()
  })
})
