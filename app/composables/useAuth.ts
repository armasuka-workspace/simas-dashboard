/**
 * Authentication Composable
 * Handles login logic, validation, and auth state
 */

// ============================================
// Type Definitions
// ============================================

export type UserRole = 'super_admin' | 'admin_sekolah' | 'tenaga_pendidik'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  sekolah_id?: string
}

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

// SessionResponse from API docs
// POST /auth/pusat/login (super_admin)
// POST /auth/internal/login (admin_sekolah, tenaga_pendidik)
interface LoginResponse {
  token?: string
  access_token?: string
  refresh_token: string
  expires_in: number
  user: User
}

// Force password update response (HTTP 202)
interface ForceUpdateResponse {
  message: string
  temp_token: string
  redirect_to: string
}

// Auth storage keys
const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  EXPIRES_IN: 'expires_in',
  USER: 'user'
} as const

// ============================================
// Storage Helpers
// ============================================

/**
 * Safely parse JSON from storage
 * Returns null if parsing fails (corrupted data)
 */
const safeJsonParse = <T>(jsonString: string | null): T | null => {
  if (!jsonString) return null
  try {
    return JSON.parse(jsonString) as T
  } catch {
    console.warn('[useAuth] Failed to parse stored data, clearing corrupted storage')
    return null
  }
}

/**
 * Get item from localStorage or sessionStorage
 */
const getStorageItem = (key: string): string | null => {
  return localStorage.getItem(key) || sessionStorage.getItem(key)
}

/**
 * Get storage based on rememberMe preference
 */
const getStorage = (rememberMe: boolean): Storage => {
  return rememberMe ? localStorage : sessionStorage
}

// ============================================
// Composable
// ============================================

export const useAuth = () => {
  // Config & State
  const config = useRuntimeConfig()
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
  // Endpoint Mapping
  // ============================================
  const getEndpoint = (role: UserRole): string => {
    switch (role) {
      case 'super_admin':
        return '/auth/pusat/login'
      case 'admin_sekolah':
      case 'tenaga_pendidik':
      default:
        return '/auth/internal/login'
    }
  }

  // Dashboard path mapping by role
  const getDashboardPath = (role: UserRole): string => {
    switch (role) {
      case 'super_admin':
        return '/super-admin/dashboard'
      case 'admin_sekolah':
        return '/admin-sekolah/dashboard'
      case 'tenaga_pendidik':
        return '/guru/dashboard'
      default:
        return '/auth/login'
    }
  }

  // ============================================
  // Computed
  // ============================================

  const isFormFilled = computed(() => {
    return form.identifier.trim().length > 0 && form.password.length > 0
  })

  const isAuthenticated = computed(() => {
    if (import.meta.client) {
      const token = getStorageItem(STORAGE_KEYS.TOKEN)
      return !!token
    }
    return false
  })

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
      const label = selectedRole.value === 'tenaga_pendidik' ? 'NIP/Email' : 'Email'
      errors.value.identifier = `${label} wajib diisi`
      return false
    }

    // Role-specific validation for guru/tenaga_pendidik (accepts NIP or email)
    if (selectedRole.value === 'tenaga_pendidik') {
      const identifier = form.identifier.trim()
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)
      const isNip = /^\d{8,18}$/.test(identifier) // NIP 8-18 digit

      if (!isEmail && !isNip) {
        errors.value.identifier = 'Masukkan NIP (8-18 digit) atau email yang valid'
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
      const endpoint = `${config.public.apiBaseUrl}${getEndpoint(selectedRole.value)}`

      // Build request body based on role
      // Super Admin: /auth/pusat/login uses 'email'
      // Admin Sekolah & Tenaga Pendidik: /auth/internal/login uses 'identifier'
      const requestBody: Record<string, string | boolean> = {
        password: form.password,
        remember_me: form.rememberMe
      }

      if (selectedRole.value === 'super_admin') {
        requestBody.email = form.identifier
      } else {
        requestBody.identifier = form.identifier
      }

      const response = await $fetch<LoginResponse | ForceUpdateResponse>(endpoint, {
        method: 'POST',
        body: requestBody
      })

      // Check if response is force password update (HTTP 202)
      if ('temp_token' in response) {
        return {
          success: false,
          forcePasswordUpdate: true,
          tempToken: response.temp_token,
          error: response.message
        }
      }

      // Normal login success
      const loginResponse = response as LoginResponse

      // Get token - handle both 'token' and 'access_token' response formats
      const authToken = loginResponse.token || loginResponse.access_token
      if (!authToken) {
        errors.value.identifier = 'Token tidak ditemukan dalam response'
        return { success: false, error: 'Token tidak ditemukan' }
      }

      // Store auth data using storage helper
      const storage = getStorage(form.rememberMe)
      storage.setItem(STORAGE_KEYS.TOKEN, authToken)
      storage.setItem(STORAGE_KEYS.REFRESH_TOKEN, loginResponse.refresh_token)
      storage.setItem(STORAGE_KEYS.EXPIRES_IN, String(loginResponse.expires_in))
      storage.setItem(STORAGE_KEYS.USER, JSON.stringify(loginResponse.user))

      // Navigate to role-specific dashboard
      const dashboardPath = getDashboardPath(loginResponse.user.role)
      await navigateTo(dashboardPath)

      return { success: true }
    } catch (error: any) {
      if (error.statusCode === 401) {
        errors.value.password = 'Email atau kata sandi tidak sesuai'
        return { success: false, error: 'Email atau kata sandi tidak sesuai' }
      }

      if (error.statusCode === 403) {
        errors.value.identifier = 'Akun tidak memiliki akses'
        return { success: false, error: 'Akun tidak memiliki akses' }
      }

      const message = error.data?.message || error.message || 'Terjadi kesalahan'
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
      const response = await $fetch<LoginResponse>(`${config.public.apiBaseUrl}/auth/internal/update-password`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${tempToken}`
        },
        body: {
          old_password: oldPassword,
          new_password: newPassword,
          confirm_password: confirmPassword
        }
      })

      // Store new tokens
      const newToken = response.token || response.access_token
      const storage = getStorage(false) // Use sessionStorage for security
      storage.setItem(STORAGE_KEYS.TOKEN, newToken)
      storage.setItem(STORAGE_KEYS.REFRESH_TOKEN, response.refresh_token)
      storage.setItem(STORAGE_KEYS.EXPIRES_IN, String(response.expires_in))
      storage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.user))

      // Navigate to role-specific dashboard
      const dashboardPath = getDashboardPath(response.user.role)
      await navigateTo(dashboardPath)

      return { success: true }
    } catch (error: any) {
      const message = error.data?.message || error.message || 'Terjadi kesalahan'
      return { success: false, error: message }
    } finally {
      isLoading.value = false
    }
  }

  /** Logout and clear auth data */
  const logout = () => {
    // Clear localStorage
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key))
    // Clear sessionStorage
    Object.values(STORAGE_KEYS).forEach(key => sessionStorage.removeItem(key))
    navigateTo('/auth/login')
  }

  /** Get current user from storage */
  const getUser = (): User | null => {
    if (import.meta.client) {
      const userStr = getStorageItem(STORAGE_KEYS.USER)
      return safeJsonParse<User>(userStr)
    }
    return null
  }

  /** Get auth token */
  const getToken = (): string | null => {
    if (import.meta.client) {
      return getStorageItem(STORAGE_KEYS.TOKEN)
    }
    return null
  }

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
