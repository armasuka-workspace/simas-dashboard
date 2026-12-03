/**
 * Auth service (#1-#4). Plain functions over the ApiClient: no Vue, no storage, no router, no toasts.
 */
import type { ApiClient } from '../core/client'
import { ApiError } from '../core/errors'
import type {
  LoginCentralBody,
  LoginInternalBody,
  LoginOutcome,
  RegisterSuperAdminBody,
  SessionResponse,
  UpdatePasswordBody
} from '../types/auth'

const asRecord = (v: unknown): Record<string, unknown> =>
  typeof v === 'object' && v !== null ? v as Record<string, unknown> : {}

/** ForceUpdateResponse (HTTP 202): `{ account_state, expires_in, temp_token }`. Only `temp_token` is required. */
function readForceUpdate(data: unknown): { tempToken: string, accountState?: string, expiresIn?: number } {
  const body = asRecord(data)
  if (typeof body.temp_token !== 'string' || body.temp_token === '') {
    throw new ApiError({
      kind: 'unexpected',
      status: 202,
      message: 'Respons wajib-ganti-password tidak memuat temp_token',
      endpoint: '/auth/internal/login'
    })
  }
  return {
    tempToken: body.temp_token,
    accountState: typeof body.account_state === 'string' ? body.account_state : undefined,
    expiresIn: typeof body.expires_in === 'number' ? body.expires_in : undefined
  }
}

export const createAuthService = (api: ApiClient) => ({
  /** #1 Super Admin login */
  loginCentral: (body: LoginCentralBody) =>
    api.call<SessionResponse>('auth.loginCentral', { body }),

  /** #2 Register another super admin (Bearer, super_admin) */
  registerSuperAdmin: (body: RegisterSuperAdminBody) =>
    api.call<SessionResponse>('auth.registerSuperAdmin', { body }),

  /**
   * #3 Internal login. The HTTP STATUS decides the outcome, not the shape of the body:
   * 200 = session, 202 = the user must set a new password with a temporary token.
   */
  loginInternal: async (body: LoginInternalBody): Promise<LoginOutcome> => {
    const { status, data } = await api.callRaw<unknown>('auth.loginInternal', { body })
    if (status === 202) return { kind: 'force_password_update', ...readForceUpdate(data) }
    return { kind: 'session', session: data as SessionResponse }
  },

  /** #4 Set a new password. Authenticated with the TEMPORARY token only; returns a normal session. */
  updatePassword: (tempToken: string, body: UpdatePasswordBody) =>
    api.call<SessionResponse>('auth.updatePassword', { tempToken, body })
})

export type AuthService = ReturnType<typeof createAuthService>
