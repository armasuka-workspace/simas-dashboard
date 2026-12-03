/**
 * Sekolah Invitation Composable
 * Handles school invitation flow for Super Admin
 */

import { normalizeError } from '~/api/core/errors'
import type { SchoolInvitationResponse as InvitationResponse } from '~/api/types/invitation'

// ============================================
// Type Definitions
// ============================================

export interface InvitationRequest {
  email: string
  name: string
}

export type { InvitationResponse }

/** The invitation token is the `token` query parameter of the link the backend returns (contract #12). */
export const tokenFromLink = (link: string | undefined): string => {
  try {
    return new URL(link ?? '').searchParams.get('token') ?? ''
  } catch {
    return ''
  }
}

// ============================================
// Composable
// ============================================

export const useSekolahInvitation = () => {
  const api = useApi()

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
      // The client sends the access token and refuses (without a network call) when there is none.
      const response = await api.admin.createSchoolInvitation(data)

      invitationResult.value = response
      return response
    } catch (e) {
      const err = normalizeError(e)
      if (err.kind === 'unauthenticated' && err.status === null) {
        error.value = 'Token tidak ditemukan. Silakan login ulang.'
      } else if (err.status === 401) {
        error.value = 'Sesi habis. Silakan login ulang.'
      } else if (err.status === 403) {
        error.value = 'Anda tidak memiliki akses untuk fitur ini.'
      } else {
        error.value = err.serverMessage || err.detail || 'Terjadi kesalahan'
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
