/**
 * Endpoint manifest: the ONLY place endpoint paths are written (architecture Part 3).
 * Derived from docs/api/SIMAS_API_Contract.md section 2 (endpoint index); `test/nuxt/api/endpoints.test.ts` fails if the two drift.
 *
 * - `/auth/...` and `/api/v1/...` are different path families. Paths are used verbatim; nothing is prefixed automatically.
 * - `n` is the endpoint number in the contract.
 * - `auth: 'temp'` marks the one endpoint (#4) that needs the temporary token instead of the access token.
 * - `outOfScope` marks endpoints that stay documented but have no service (parents / KYC / students, gap G10).
 * - `liveOnly` marks endpoints that the running backend has (Swagger `/swagger/doc.json`) but the contract document
 *   does not list yet. They are numbered from 46 so the contract numbers stay as they are.
 */
import type { UserRole } from '../types/auth'

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
export type EndpointAuth = 'none' | 'bearer' | 'temp'

export interface EndpointDef {
  n: number
  method: HttpMethod
  path: string
  auth: EndpointAuth
  role?: UserRole
  outOfScope?: boolean
  liveOnly?: boolean
}

export const ENDPOINTS = {
  'auth.loginCentral': { n: 1, method: 'POST', path: '/auth/central/login', auth: 'none' },
  'auth.registerSuperAdmin': { n: 2, method: 'POST', path: '/auth/central/register', auth: 'bearer', role: 'super_admin' },
  'auth.loginInternal': { n: 3, method: 'POST', path: '/auth/internal/login', auth: 'none' },
  'auth.updatePassword': { n: 4, method: 'PUT', path: '/auth/internal/update-password', auth: 'temp' },
  'school.list': { n: 5, method: 'GET', path: '/api/v1/schools', auth: 'bearer', role: 'super_admin' },
  'school.get': { n: 6, method: 'GET', path: '/api/v1/schools/{id}', auth: 'bearer', role: 'super_admin' },
  'school.getLegalDocuments': { n: 7, method: 'GET', path: '/api/v1/schools/{id}/legal-documents', auth: 'bearer', role: 'super_admin' },
  'school.update': { n: 8, method: 'PUT', path: '/api/v1/schools/{id}', auth: 'bearer', role: 'super_admin' },
  'school.verify': { n: 9, method: 'PUT', path: '/api/v1/schools/{id}/verify', auth: 'bearer', role: 'super_admin' },
  'admin.registerSchoolAdmin': { n: 10, method: 'POST', path: '/api/v1/admin/register-school-admin', auth: 'bearer', role: 'super_admin' },
  'admin.registerEducator': { n: 11, method: 'POST', path: '/api/v1/admin/register-educator', auth: 'bearer', role: 'super_admin' },
  'admin.createSchoolInvitation': { n: 12, method: 'POST', path: '/api/v1/admin/schools/invitation', auth: 'bearer', role: 'super_admin' },
  'educator.registerByAdmin': { n: 13, method: 'POST', path: '/api/v1/schools/me/register-educator', auth: 'bearer', role: 'admin_sekolah' },
  'admin.listOnboarding': { n: 14, method: 'GET', path: '/api/v1/admin/onboarding', auth: 'bearer', outOfScope: true },
  'admin.getOnboarding': { n: 15, method: 'GET', path: '/api/v1/admin/onboarding/{user_id}', auth: 'bearer', role: 'super_admin', outOfScope: true },
  'admin.verifyOnboarding': { n: 16, method: 'PUT', path: '/api/v1/admin/onboarding/{user_id}/verify', auth: 'bearer', role: 'super_admin', outOfScope: true },
  'admin.verifyKyc': { n: 17, method: 'PUT', path: '/api/v1/admin/kyc/{id}/verify', auth: 'bearer', role: 'super_admin', outOfScope: true },
  'admin.verifyStudent': { n: 18, method: 'PUT', path: '/api/v1/admin/students/{id}/verify', auth: 'bearer', role: 'super_admin', outOfScope: true },
  'invitation.validate': { n: 19, method: 'GET', path: '/api/v1/schools/invitation/validate', auth: 'none' },
  'invitation.register': { n: 20, method: 'POST', path: '/api/v1/schools/invitation/register', auth: 'none' },
  'invitation.verifyOtp': { n: 21, method: 'POST', path: '/api/v1/schools/invitation/verify-otp', auth: 'none' },
  'invitation.resendOtp': { n: 22, method: 'POST', path: '/api/v1/schools/invitation/resend-otp', auth: 'none' },
  'school.submitMyData': { n: 23, method: 'POST', path: '/api/v1/schools/me/data', auth: 'bearer', role: 'admin_sekolah' },
  'school.listLevels': { n: 24, method: 'GET', path: '/api/v1/schools/levels', auth: 'none' },
  'school.getMine': { n: 25, method: 'GET', path: '/api/v1/schools/me', auth: 'bearer', role: 'admin_sekolah' },
  'school.updateMine': { n: 26, method: 'PUT', path: '/api/v1/schools/me', auth: 'bearer', role: 'admin_sekolah' },
  'school.resubmit': { n: 27, method: 'POST', path: '/api/v1/schools/me/resubmit', auth: 'bearer', role: 'admin_sekolah' },
  'school.getProgress': { n: 28, method: 'GET', path: '/api/v1/schools/me/progress', auth: 'bearer', role: 'admin_sekolah' },
  'region.listDistricts': { n: 29, method: 'GET', path: '/api/v1/regions/districts', auth: 'none' },
  'region.listProvinces': { n: 30, method: 'GET', path: '/api/v1/regions/provinces', auth: 'none' },
  'region.listRegencies': { n: 31, method: 'GET', path: '/api/v1/regions/regencies', auth: 'none' },
  'region.listVillages': { n: 32, method: 'GET', path: '/api/v1/regions/villages', auth: 'none' },
  'educator.create': { n: 33, method: 'POST', path: '/api/v1/schools/me/educators', auth: 'bearer', role: 'admin_sekolah' },
  'educator.list': { n: 34, method: 'GET', path: '/api/v1/schools/me/educators', auth: 'bearer', role: 'admin_sekolah' },
  'educator.get': { n: 35, method: 'GET', path: '/api/v1/schools/me/educators/{id}', auth: 'bearer', role: 'admin_sekolah' },
  'educator.update': { n: 36, method: 'PUT', path: '/api/v1/schools/me/educators/{id}', auth: 'bearer', role: 'admin_sekolah' },
  'educator.updateStatus': { n: 37, method: 'PUT', path: '/api/v1/schools/me/educators/{id}/status', auth: 'bearer', role: 'admin_sekolah' },
  'educator.createSchedule': { n: 38, method: 'POST', path: '/api/v1/schools/me/educators/{id}/schedules', auth: 'bearer', role: 'admin_sekolah' },
  'educator.listSchedules': { n: 39, method: 'GET', path: '/api/v1/schools/me/educators/{id}/schedules', auth: 'bearer', role: 'admin_sekolah' },
  'educator.updateSchedule': { n: 40, method: 'PUT', path: '/api/v1/schools/me/educators/{id}/schedules/{schedule_id}', auth: 'bearer', role: 'admin_sekolah' },
  'educator.deleteSchedule': { n: 41, method: 'DELETE', path: '/api/v1/schools/me/educators/{id}/schedules/{schedule_id}', auth: 'bearer', role: 'admin_sekolah' },
  'educatorPortal.getMe': { n: 42, method: 'GET', path: '/api/v1/educators/me', auth: 'bearer', role: 'tenaga_pendidik' },
  'educatorPortal.updateMe': { n: 43, method: 'PUT', path: '/api/v1/educators/me', auth: 'bearer', role: 'tenaga_pendidik' },
  'educatorPortal.listMySchedules': { n: 44, method: 'GET', path: '/api/v1/educators/me/schedules', auth: 'bearer', role: 'tenaga_pendidik' },
  'educatorPortal.getThisWeek': { n: 45, method: 'GET', path: '/api/v1/educators/me/schedules/this-week', auth: 'bearer', role: 'tenaga_pendidik' },
  'school.summary': { n: 46, method: 'GET', path: '/api/v1/schools/summary', auth: 'bearer', role: 'super_admin', liveOnly: true }
} as const satisfies Record<string, EndpointDef>

export type EndpointKey = keyof typeof ENDPOINTS

/**
 * Fills `{name}` placeholders (each value is URL-encoded). Throws if a placeholder has no value,
 * so a half-built URL never reaches the network.
 */
export function buildPath(path: string, params: Record<string, string | number> = {}): string {
  return path.replace(/\{(\w+)\}/g, (_, name: string) => {
    const value = params[name]
    if (value === undefined || value === '') throw new Error(`Missing path parameter "${name}" for ${path}`)
    return encodeURIComponent(String(value))
  })
}
