/**
 * School invitation types, from the contract (#12, #19-#22).
 */

/** #12 request */
export interface CreateSchoolInvitationBody {
  email: string
  name: string
}

/** #12 response, as the contract documents it (the token is the `token` query parameter of `link`) */
export interface SchoolInvitationResponse {
  message: string
  email: string
  link: string
  expired_in_days: number
}

/** #19 response */
export interface InvitationValidation {
  valid: boolean
  email: string
  name: string
  expires_at?: string
}

/** #20 request */
export interface RegisterSchoolBody {
  token: string
  email: string
  password: string
  school_name: string
  no_whatsapp: string
  pernyataan_perwakilan: boolean
  setuju_syarat_ketentuan: boolean
}

/** #20 (201) and #22 (200) response */
export interface OtpSentResponse {
  message: string
  email: string
  /** Unit not documented (G5); the example is 180 */
  expires_in?: number
}

/** #21 request */
export interface VerifyOtpBody {
  email: string
  otp_code: string
}
