/**
 * Super Admin service. Only what the app uses today: #12 (create school invitation).
 * #10 and #11 are added with the screens that need them; #14-#18 (parents / KYC / students) are out of
 * the web scope and have no service.
 */
import type { ApiClient } from '../core/client'
import type { CreateSchoolInvitationBody, SchoolInvitationResponse } from '../types/invitation'

export const createAdminService = (api: ApiClient) => ({
  /** #12 (Bearer, super_admin) */
  createSchoolInvitation: (body: CreateSchoolInvitationBody) =>
    api.call<SchoolInvitationResponse>('admin.createSchoolInvitation', { body })
})

export type AdminService = ReturnType<typeof createAdminService>
