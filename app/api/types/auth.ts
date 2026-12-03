/**
 * Auth types, from the contract (#1-#4, #21). Names stay in the backend's snake_case.
 */

export type UserRole = 'super_admin' | 'admin_sekolah' | 'tenaga_pendidik'

export const USER_ROLES: readonly UserRole[] = ['super_admin', 'admin_sekolah', 'tenaga_pendidik']

export const isUserRole = (value: unknown): value is UserRole =>
  typeof value === 'string' && (USER_ROLES as readonly string[]).includes(value)

/**
 * `user` inside SessionResponse. The contract's examples return different subsets
 * (#21 returns 5 fields, #1 returns 16), so everything but `id` and `role` is optional.
 */
export interface SessionUser {
  id: string
  role: UserRole
  email?: string
  name?: string
  no_whatsapp?: string
  avatar_url?: string
  account_status?: string
  onboarding_status?: string
  is_password_updated?: boolean
  sekolah_id?: string
}

/** SessionResponse: #1, #2 (201), #3 (200), #4, #21 */
export interface SessionResponse {
  access_token: string
  refresh_token: string
  /** Unit not documented (gap G5); stored as received */
  expires_in: number
  account_status?: string
  onboarding_status?: string
  /** Backend-provided landing hint (G14); values are not documented, so it is not interpreted yet */
  redirect_to?: string
  user: SessionUser
  /** Legacy field some earlier code accepted. Not in the contract. */
  token?: string
}

export interface LoginCentralBody {
  email: string
  password: string
  /** Not in the contract (G11); still sent because the current UI sends it */
  remember_me?: boolean
}

export interface LoginInternalBody {
  identifier: string
  password: string
  /** Not in the contract (G11); still sent because the current UI sends it */
  remember_me?: boolean
}

export interface RegisterSuperAdminBody {
  email: string
  name: string
  password: string
}

export interface UpdatePasswordBody {
  old_password: string
  new_password: string
  confirm_password: string
}

/**
 * Outcome of POST /auth/internal/login. HTTP 202 is a separate outcome, never a session,
 * and the temporary token is never treated as an access token.
 */
export type LoginOutcome =
  | { kind: 'session', session: SessionResponse }
  | { kind: 'force_password_update', tempToken: string, accountState?: string, expiresIn?: number }

/** ForceUpdateResponse (HTTP 202 of #3), as documented in the contract */
export interface ForceUpdateResponse {
  account_state: string
  /** Lifetime of the temporary token; unit not documented (G5) */
  expires_in: number
  temp_token: string
}
