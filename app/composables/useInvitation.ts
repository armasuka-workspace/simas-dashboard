/**
 * Invitation Registration Composable
 * Validates the invitation token and registers the Admin Sekolah account.
 * Next step after register() succeeds: OTP verification (see useOtp).
 */

import { normalizeError } from '~/api/core/errors'

// ============================================
// Type Definitions
// ============================================

export type { InvitationValidation } from '~/api/types/invitation'

export interface InvitationForm {
  schoolName: string
  whatsapp: string
  email: string
  password: string
  confirmPassword: string
  agreeTerms: boolean
  agreePrivacy: boolean
}

export interface InvitationErrors {
  schoolName: string
  whatsapp: string
  email: string
  password: string
  confirmPassword: string
  general: string
}

export interface RegistrationResult {
  success: boolean
  error?: string
}

// ============================================
// Composable
// ============================================

export const useInvitation = () => {
  const api = useApi()
  const route = useRoute()

  // State
  const isValidating = ref(true)
  const isRegistering = ref(false)
  const invitation = ref<InvitationValidation | null>(null)
  const invitationError = ref<string | null>(null)
  const token = ref('')

  // Form state
  const form = reactive<InvitationForm>({
    schoolName: '',
    whatsapp: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
    agreePrivacy: false
  })

  const errors = reactive<InvitationErrors>({
    schoolName: '',
    whatsapp: '',
    email: '',
    password: '',
    confirmPassword: '',
    general: ''
  })

  // Password rule (PRD 3.1 / 5.1): 8-16 chars, lower + upper, digit, special (!@#$%&*)
  const isPasswordStrong = computed(() =>
    form.password.length >= 8 &&
    form.password.length <= 16 &&
    /[a-z]/.test(form.password) &&
    /[A-Z]/.test(form.password) &&
    /\d/.test(form.password) &&
    /[!@#$%&*]/.test(form.password)
  )

  watch(() => form.password, (password) => {
    errors.password = password && !isPasswordStrong.value
      ? '8-16 karakter, huruf besar & kecil, angka, dan karakter (!@#$%&*)'
      : ''
  })

  // WhatsApp (PRD 5.1): Indonesian number, 08xx (10-13 digit) or +62xx
  const normalizedWhatsapp = computed(() => form.whatsapp.replace(/[\s-]/g, ''))
  const isWhatsappValid = computed(() => /^(08\d{8,11}|\+62\d{9,12})$/.test(normalizedWhatsapp.value))

  watch(() => form.whatsapp, (whatsapp) => {
    errors.whatsapp = whatsapp && !isWhatsappValid.value
      ? 'Gunakan format 08xx (10-13 digit) atau +62xx'
      : ''
  })

  // Computed
  const passwordsMatch = computed(() =>
    form.password === form.confirmPassword && form.confirmPassword.length > 0
  )

  const canSubmit = computed(() =>
    form.schoolName.trim().length > 0 &&
    isWhatsappValid.value &&
    form.email.trim().length > 0 &&
    isPasswordStrong.value &&
    passwordsMatch.value &&
    form.agreeTerms &&
    form.agreePrivacy
  )

  // ============================================
  // Actions
  // ============================================

  const clearError = (field: keyof InvitationErrors) => {
    errors[field] = ''
  }

  /**
   * Validate invitation token and pre-fill the email
   */
  const validateToken = async (invitationToken: string): Promise<boolean> => {
    isValidating.value = true
    invitationError.value = null
    token.value = invitationToken

    try {
      const response = await api.invitation.validate(invitationToken)

      if (!response.valid) {
        invitationError.value = 'Link undangan tidak valid atau sudah kadaluarsa'
        return false
      }

      invitation.value = response
      form.email = response.email
      return true
    } catch (e) {
      const error = normalizeError(e)
      if (error.status === 400 || error.status === 404) {
        invitationError.value = error.serverMessage || 'Link undangan tidak valid atau sudah kadaluarsa'
      } else {
        invitationError.value = 'Gagal memvalidasi link undangan'
      }
      return false
    } finally {
      isValidating.value = false
    }
  }

  /**
   * Read ?token= from the URL and validate it
   */
  const initFromUrl = async (): Promise<boolean> => {
    const urlToken = route.query.token as string | undefined

    if (!urlToken) {
      invitationError.value = 'Link undangan tidak valid'
      isValidating.value = false
      return false
    }

    return await validateToken(urlToken)
  }

  /**
   * Submit registration. On success the backend sends an OTP to form.email.
   */
  const register = async (): Promise<RegistrationResult> => {
    if (!canSubmit.value) return { success: false, error: 'Validasi gagal' }

    isRegistering.value = true
    errors.general = ''

    try {
      await api.invitation.register({
        token: token.value,
        email: form.email,
        password: form.password,
        school_name: form.schoolName,
        no_whatsapp: normalizedWhatsapp.value,
        pernyataan_perwakilan: form.agreeTerms,
        setuju_syarat_ketentuan: form.agreePrivacy
      })

      return { success: true }
    } catch (e) {
      const error = normalizeError(e)

      // UNCONFIRMED codes: the contract documents none of these (gap G4). Kept so behavior does not change.
      if (error.status === 400) {
        const code = error.code
        if (code === 'invalid_invitation') {
          errors.general = 'Link undangan tidak valid atau sudah kadaluarsa'
        } else if (code === 'email_mismatch') {
          errors.general = 'Email tidak cocok dengan email undangan'
        } else if (code === 'password_mismatch') {
          errors.confirmPassword = 'Konfirmasi kata sandi tidak cocok'
        } else if (code === 'weak_password') {
          errors.password = 'Kata sandi tidak memenuhi ketentuan keamanan'
        } else {
          errors.general = error.serverMessage || 'Data yang dimasukkan tidak valid'
        }
      } else if (error.status === 409) {
        errors.general = 'Akun dengan email ini sudah terdaftar'
      } else {
        errors.general = 'Terjadi kesalahan saat mendaftarkan akun'
      }

      return { success: false, error: errors.general || errors.password || errors.confirmPassword }
    } finally {
      isRegistering.value = false
    }
  }

  const goToLogin = () => navigateTo('/auth/login')

  return {
    // State
    invitation,
    invitationError,
    isValidating,
    isRegistering,

    // Form
    form,
    errors,

    // Computed
    passwordsMatch,
    canSubmit,

    // Actions
    clearError,
    validateToken,
    initFromUrl,
    register,
    goToLogin
  }
}
