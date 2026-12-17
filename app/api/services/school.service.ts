/**
 * School service: the school admin's own school (#25) and the Super Admin's school review
 * (#5 list, #6 detail, #7 legal documents, #9 verify, #46 summary).
 */
import type { ApiClient } from '../core/client'
import type {
  LegalDocumentUrls,
  Sekolah,
  SchoolDetailResponse,
  SchoolListQuery,
  SchoolListResponse,
  SchoolSummary,
  VerifySchoolBody
} from '../types/school'

export const createSchoolService = (api: ApiClient) => ({
  /** #25 (Bearer, admin_sekolah) */
  getMine: () =>
    api.call<Sekolah>('school.getMine'),

  /** #5 (Bearer, super_admin). Empty values are left out of the query string. */
  list: (query: SchoolListQuery = {}, signal?: AbortSignal) =>
    api.call<SchoolListResponse>('school.list', {
      query: {
        status: query.status || undefined,
        jenjang: query.jenjang,
        search: query.search || undefined,
        page: query.page,
        limit: query.limit
      },
      signal
    }),

  /** #46 (Bearer, super_admin): count per status */
  summary: () =>
    api.call<SchoolSummary>('school.summary'),

  /** #6 (Bearer, super_admin): the school and its status history */
  get: (id: string) =>
    api.call<SchoolDetailResponse>('school.get', { params: { id } }),

  /** #7 (Bearer, super_admin): fresh presigned URLs (15 minutes) for the uploaded legal documents */
  getLegalDocuments: (id: string) =>
    api.call<LegalDocumentUrls>('school.getLegalDocuments', { params: { id } }),

  /** #9 (Bearer, super_admin): decide a submission that is `menunggu_verifikasi` */
  verify: (id: string, body: VerifySchoolBody) =>
    api.call<Sekolah>('school.verify', { params: { id }, body })
})

export type SchoolService = ReturnType<typeof createSchoolService>
