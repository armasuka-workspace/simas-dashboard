/**
 * Authentication Composable
 * Handles login logic, validation, and auth state
 */

import { resolvePostLoginPath } from '~/api/core/route-policy'
import { normalizeError } from '~/api/core/errors'
import type { ApiError } from '~/api/core/errors'
import type { LoginInternalBody, SessionUser, UserRole } from '~/api/types/auth'

// ============================================
// Type Definitions
// ============================================

export type { UserRole } from '~/api/types/auth'

/** The user stored with the session (see SessionUser for the optional fields) */
export type User = SessionUser

export interface LoginCredentials {
  identifier: string
  password: string
  rememberMe: boolean
}

export interface ValidationErrors {
  identifier?: string
  password?: string
}

export interface LoginResult {
  success: boolean
  error?: string
  forcePasswordUpdate?: boolean
  tempToken?: string
}

/** Same text the UI always showed: the backend message, else the underlying error message */
const messageOf = (error: ApiError) => error.serverMessage || error.detail || 'Terjadi kesalahan'

// ============================================
// Composable
// ============================================

export const useAuth = () => {
  // State
  const api = useApi()
  const session = useSession()
  const isLoading = ref(false)
  const errors = ref<ValidationErrors>({})

  // Form State
  const selectedRole = ref<UserRole>('tenaga_pendidik')
  const showPassword = ref(false)

  const form = reactive<LoginCredentials>({
    identifier: '',
    password: '',
    rememberMe: false
  })

  // ============================================
  // Computed
  // ============================================

  const isFormFilled = computed(() => {
    return form.identifier.trim().length > 0 && form.password.length > 0
  })

  const isAuthenticated = session.isAuthenticated

  // ============================================
  // Actions
  // ============================================

  /**
   * Switch between roles
   * Clears form and errors when switching
   */
  const setRole = (role: UserRole) => {
    selectedRole.value = role
    errors.value = {}
    form.identifier = ''
    form.password = ''
  }

  /** Toggle password visibility */
  const togglePassword = () => {
    showPassword.value = !showPassword.value
  }

  /**
   * Validate form fields based on selected role
   */
  const validate = (): boolean => {
    errors.value = {}

    // Validate identifier
    if (!form.identifier.trim()) {
      const label = selectedRole.value === 'tenaga_pendidik' ? 'NIP/NUPTK' : 'Email'
      errors.value.identifier = `${label} wajib diisi`
      return false
    }

    // Guru/tenaga_pendidik: NIP (18 digit) or NUPTK (16 digit) - PRD 5.6
    if (selectedRole.value === 'tenaga_pendidik') {
      if (!/^(\d{18}|\d{16})$/.test(form.identifier.trim())) {
        errors.value.identifier = 'Masukkan NIP (18 digit) atau NUPTK (16 digit) yang valid'
        return false
      }
    } else {
      // Admin & Super Admin: must be email
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.identifier.trim())) {
        errors.value.identifier = 'Format email tidak valid'
        return false
      }
    }

    // Validate password
    if (!form.password) {
      errors.value.password = 'Kata sandi wajib diisi'
      return false
    }

    return true
  }

  /**
   * Submit login form
   */
  const login = async (): Promise<LoginResult> => {
    if (!validate()) {
      return { success: false, error: 'Validasi gagal' }
    }

    isLoading.value = true

    try {
      // Super Admin: /auth/central/login uses 'email'
      // Admin Sekolah & Tenaga Pendidik: /auth/internal/login uses 'identifier'
      const outcome = selectedRole.value === 'super_admin'
        ? {
            kind: 'session' as const,
            session: await api.auth.loginCentral({
              email: form.identifier,
              password: form.password,
              remember_me: form.rememberMe
            })
          }
        : await api.auth.loginInternal({
            identifier: form.identifier,
            password: form.password,
            remember_me: form.rememberMe
          } satisfies LoginInternalBody)

      // HTTP 202: the user must set a new password. This is not a login: nothing is stored,
      // and the temporary token is only handed to the update-password page.
      if (outcome.kind === 'force_password_update') {
        await navigateTo({ path: '/auth/update-password', query: { token: outcome.tempToken } })
        return {
          success: false,
          forcePasswordUpdate: true,
          tempToken: outcome.tempToken,
          error: 'Anda harus mengganti kata sandi terlebih dahulu'
        }
      }

      const stored = session.apply(outcome.session, { persistence: form.rememberMe ? 'local' : 'session' })
      if (!stored) {
        errors.value.identifier = 'Token tidak ditemukan dalam response'
        return { success: false, error: 'Token tidak ditemukan' }
      }

      // Navigate to role-specific dashboard
      await navigateTo(resolvePostLoginPath(outcome.session.user.role))

      return { success: true }
    } catch (e) {
      const error = normalizeError(e)
      if (error.status === 401) {
        errors.value.password = 'Email atau kata sandi tidak sesuai'
        return { success: false, error: 'Email atau kata sandi tidak sesuai' }
      }

      if (error.status === 403) {
        errors.value.identifier = 'Akun tidak memiliki akses'
        return { success: false, error: 'Akun tidak memiliki akses' }
      }

      const message = messageOf(error)
      errors.value.identifier = message
      return { success: false, error: message }
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Update password (for force password update flow)
   */
  const updatePassword = async (
    tempToken: string,
    oldPassword: string,
    newPassword: string,
    confirmPassword: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (newPassword !== confirmPassword) {
      return { success: false, error: 'Konfirmasi kata sandi tidak cocok' }
    }

    isLoading.value = true

    try {
      // Authenticated with the TEMPORARY token only; the result is a normal session.
      const response = await api.auth.updatePassword(tempToken, {
        old_password: oldPassword,
        new_password: newPassword,
        confirm_password: confirmPassword
      })

      // Use sessionStorage for security
      if (!session.apply(response, { persistence: 'session' })) {
        return { success: false, error: 'Token tidak ditemukan' }
      }

      await navigateTo(resolvePostLoginPath(response.user.role))

      return { success: true }
    } catch (e) {
      return { success: false, error: messageOf(normalizeError(e)) }
    } finally {
      isLoading.value = false
    }
  }

  /** Logout and clear auth data */
  const logout = () => {
    void session.logout()
    navigateTo('/auth/login')
  }

  /** Get current user from the session */
  const getUser = (): User | null => session.user.value

  /** Get auth token */
  const getToken = (): string | null => session.getAccessToken()

  return {
    // State
    form,
    errors,
    selectedRole,
    isLoading,
    showPassword,

    // Computed
    isFormFilled,
    isAuthenticated,

    // Actions
    setRole,
    togglePassword,
    validate,
    login,
    updatePassword,
    logout,
    getUser,
    getToken
  }
}
