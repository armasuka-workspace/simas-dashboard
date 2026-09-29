/**
 * Sekolah Invitation Composable
 * Handles school invitation flow for Super Admin
 */

import type { UserRole } from './useAuth'

// ============================================
// Type Definitions
// ============================================

export interface InvitationRequest {
  email: string
  name: string
}

export interface InvitationResponse {
  message: string
  invitation_token: string
  email: string
  expires_at: string
}

export interface ApiError {
  code: string
  message: string
}

// ============================================
// Composable
// ============================================

export const useSekolahInvitation = () => {
  const config = useRuntimeConfig()
  const { getToken } = useAuth()

  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const invitationResult = ref<InvitationResponse | null>(null)

  /**
   * Generate school invitation (Super Admin only)
   */
  const generateInvitation = async (data: InvitationRequest): Promise<InvitationResponse | null> => {
    isLoading.value = true
    error.value = null
    invitationResult.value = null

    try {
      const token = getToken()
      if (!token) {
        error.value = 'Token tidak ditemukan. Silakan login ulang.'
        return null
      }

      const response = await $fetch<InvitationResponse>(`${config.public.apiBaseUrl}/api/v1/admin/sekolah/invitation`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: data
      })

      invitationResult.value = response
      return response
    } catch (err: any) {
      if (err.statusCode === 401) {
        error.value = 'Sesi habis. Silakan login ulang.'
      } else if (err.statusCode === 403) {
        error.value = 'Anda tidak memiliki akses untuk fitur ini.'
      } else {
        error.value = err.data?.message || err.message || 'Terjadi kesalahan'
      }
      return null
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Reset state
   */
  const reset = () => {
    error.value = null
    invitationResult.value = null
  }

  return {
    // State
    isLoading,
    error,
    invitationResult,

    // Actions
    generateInvitation,
    reset
  }
}
