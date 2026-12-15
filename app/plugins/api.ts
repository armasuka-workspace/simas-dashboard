/**
 * Builds the API client and the services once per Nuxt app instance (never at module level,
 * so nothing is shared between SSR requests). Pages and composables use `useApi()`.
 */
import { createApiClient } from '~/api/core/client'
import { LOGIN_PATH } from '~/api/core/route-policy'
import { createAdminService } from '~/api/services/admin.service'
import { createAuthService } from '~/api/services/auth.service'
import { createInvitationService } from '~/api/services/invitation.service'
import { createRegionService } from '~/api/services/region.service'
import { createSchoolService } from '~/api/services/school.service'
import { createWilayahService } from '~/api/services/wilayah.service'

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()
  const session = useSession()

  const client = createApiClient({
    baseURL: config.public.apiBaseUrl,
    getAccessToken: () => session.getAccessToken(),
    // No `refreshSession` on purpose: the backend has no documented refresh endpoint (contract gap G1).
    // Until it does, a 401 on a Bearer call ends the session. When the contract exists, inject it here.
    onSessionExpired: () => {
      session.clear('expired')
      void nuxtApp.runWithContext(() => navigateTo(LOGIN_PATH))
    }
  })

  return {
    provide: {
      api: {
        client,
        auth: createAuthService(client),
        invitation: createInvitationService(client),
        region: createRegionService(client),
        wilayah: createWilayahService(),
        admin: createAdminService(client),
        school: createSchoolService(client)
      }
    }
  }
})
