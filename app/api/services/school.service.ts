/**
 * School service for the school admin. Only what the app uses today: #25 (own school's data).
 */
import type { ApiClient } from '../core/client'
import type { Sekolah } from '../types/school'

export const createSchoolService = (api: ApiClient) => ({
  /** #25 (Bearer, admin_sekolah) */
  getMine: () =>
    api.call<Sekolah>('school.getMine')
})

export type SchoolService = ReturnType<typeof createSchoolService>
