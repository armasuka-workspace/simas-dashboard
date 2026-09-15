/**
 * Authentication Composable
 * Handles login logic, validation, and auth state
 */
export type UserRole = 'guru' | 'admin'

interface LoginCredentials {
  identifier: string
  password: string
  rememberMe: boolean
}

interface ValidationErrors {
  identifier?: string
  password?: string
}

export const useAuth = () => {
  // Config & State
  const config = useRuntimeConfig()
  const isLoading = ref(false)
  const errors = ref<ValidationErrors>({})

  // Form State
  const selectedRole = ref<UserRole>('guru')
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

  const isAuthenticated = computed(() => {
    if (import.meta.client) {
      const token = localStorage.getItem('auth_token')
        || sessionStorage.getItem('auth_token')
      return !!token
    }
    return false
  })

  // ============================================
  // Actions
  // ============================================

  /**
   * Switch between Guru and Admin role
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
      const label = selectedRole.value === 'guru' ? 'NIP/NUPTK' : 'Email sekolah'
      errors.value.identifier = `${label} wajib diisi`
      return false
    }

    // Role-specific validation
    if (selectedRole.value === 'guru') {
      if (!/^\d{18}$/.test(form.identifier.trim())) {
        errors.value.identifier = 'NIP/NUPTK harus 18 digit angka'
        return false
      }
    } else {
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
  const login = async (): Promise<{ success: boolean; error?: string }> => {
    if (!validate()) {
      return { success: false, error: 'Validasi gagal' }
    }

    isLoading.value = true

    try {
      const endpoint = selectedRole.value === 'guru'
        ? `${config.public.apiBaseUrl}/auth/login/guru`
        : `${config.public.apiBaseUrl}/auth/login/admin`

      const bodyKey = selectedRole.value === 'guru' ? 'nuptk' : 'email'

      const response = await $fetch<{ token: string; user: User }>(endpoint, {
        method: 'POST',
        body: {
          [bodyKey]: form.identifier,
          password: form.password,
          remember_me: form.rememberMe
        }
      })

      // Store auth data
      const storage = form.rememberMe ? localStorage : sessionStorage
      storage.setItem('auth_token', response.token)
      storage.setItem('user', JSON.stringify(response.user))

      // Navigate to dashboard
      await navigateTo('/dashboard')

      return { success: true }
    } catch (error: any) {
      if (error.statusCode === 401) {
        errors.value.password = 'NIP/NUPTK atau kata sandi tidak sesuai'
        return { success: false, error: 'Kata sandi tidak sesuai' }
      }

      const message = error.data?.message || error.message || 'Terjadi kesalahan'
      errors.value.identifier = message
      return { success: false, error: message }
    } finally {
      isLoading.value = false
    }
  }

  /** Logout and clear auth data */
  const logout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user')
    sessionStorage.removeItem('auth_token')
    sessionStorage.removeItem('user')
    navigateTo('/auth/login')
  }

  /** Get current user from storage */
  const getUser = (): User | null => {
    if (import.meta.client) {
      const userStr = localStorage.getItem('user') || sessionStorage.getItem('user')
      return userStr ? JSON.parse(userStr) : null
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
    logout,
    getUser
  }
}

// Type definitions
interface User {
  id: string
  name: string
  email: string
  role: UserRole
}
