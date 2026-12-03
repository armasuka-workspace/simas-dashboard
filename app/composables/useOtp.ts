/**
 * OTP Verification Composable
 * Verifies the OTP sent after school registration, stores the session
 * returned by the backend, and handles resend + countdown.
 */

import { normalizeError } from '~/api/core/errors'

// ============================================
// Type Definitions
// ============================================

export interface OtpResult {
  success: boolean
  error?: string
}

const OTP_TTL = 180 // seconds the code is valid
const RESEND_AFTER = 60 // seconds before "resend" is enabled

// ============================================
// Composable
// ============================================

export const useOtp = (email: MaybeRefOrGetter<string>) => {
  const api = useApi()
  const session = useSession()

  // State
  const otpCode = ref('')
  const error = ref<string | null>(null)
  const isVerifying = ref(false)
  const isResending = ref(false)

  // Countdown
  const countdown = ref(OTP_TTL)
  let timerInterval: ReturnType<typeof setInterval> | null = null

  const formattedTime = computed(() => {
    const minutes = Math.floor(countdown.value / 60)
    const seconds = countdown.value % 60
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  })

  const isResendDisabled = computed(() => countdown.value > OTP_TTL - RESEND_AFTER)

  const stopCountdown = () => {
    if (timerInterval) {
      clearInterval(timerInterval)
      timerInterval = null
    }
  }

  const startCountdown = () => {
    stopCountdown()
    countdown.value = OTP_TTL

    timerInterval = setInterval(() => {
      if (countdown.value > 0) {
        countdown.value--
      } else {
        stopCountdown()
      }
    }, 1000)
  }

  // ============================================
  // Actions
  // ============================================

  const clearError = () => {
    error.value = null
  }

  /**
   * Verify OTP. On success the session is stored (sessionStorage) and the
   * caller decides where to navigate.
   */
  const verify = async (): Promise<OtpResult> => {
    if (otpCode.value.length !== 6) {
      error.value = 'Masukkan 6 karakter kode OTP'
      return { success: false, error: error.value }
    }

    isVerifying.value = true
    error.value = null

    try {
      const response = await api.invitation.verifyOtp({ email: toValue(email), otp_code: otpCode.value })

      stopCountdown()

      if (!session.apply(response, { persistence: 'session' })) {
        error.value = 'Token tidak ditemukan'
        return { success: false, error: error.value }
      }

      return { success: true }
    } catch (e) {
      const err = normalizeError(e)

      // UNCONFIRMED codes: the contract documents none of these (gap G4). Kept so behavior does not change.
      if (err.status === 400) {
        const code = err.code
        if (code === 'invalid_otp') {
          error.value = 'Kode salah, coba lagi'
        } else if (code === 'otp_expired') {
          error.value = 'Kode sudah kadaluarsa'
        } else {
          error.value = err.serverMessage || 'Kode OTP tidak valid'
        }
      } else {
        error.value = 'Terjadi kesalahan saat memverifikasi'
      }

      return { success: false, error: error.value }
    } finally {
      isVerifying.value = false
    }
  }

  /**
   * Resend OTP (only after the cooldown)
   */
  const resend = async (): Promise<OtpResult> => {
    if (isResendDisabled.value || isResending.value) {
      return { success: false, error: 'Belum bisa mengirim ulang kode' }
    }

    isResending.value = true
    error.value = null

    try {
      await api.invitation.resendOtp(toValue(email))

      startCountdown()
      return { success: true }
    } catch {
      error.value = 'Gagal mengirim kode OTP'
      return { success: false, error: error.value }
    } finally {
      isResending.value = false
    }
  }

  onUnmounted(stopCountdown)

  return {
    // State
    otpCode,
    error,
    isVerifying,
    isResending,
    countdown,

    // Computed
    formattedTime,
    isResendDisabled,

    // Actions
    verify,
    resend,
    clearError,
    startCountdown,
    stopCountdown
  }
}
