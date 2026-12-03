/**
 * School invitation service (#19-#22). All public: no token is ever sent.
 */
import type { ApiClient } from '../core/client'
import type { SessionResponse } from '../types/auth'
import type { InvitationValidation, OtpSentResponse, RegisterSchoolBody, VerifyOtpBody } from '../types/invitation'

export const createInvitationService = (api: ApiClient) => ({
  /** #19 */
  validate: (token: string) =>
    api.call<InvitationValidation>('invitation.validate', { query: { token } }),

  /** #20 (201): sends an OTP to the email; the account is created after OTP verification */
  register: (body: RegisterSchoolBody) =>
    api.call<OtpSentResponse>('invitation.register', { body }),

  /** #21: creates the account and returns a session */
  verifyOtp: (body: VerifyOtpBody) =>
    api.call<SessionResponse>('invitation.verifyOtp', { body }),

  /** #22 (429 when asked too often) */
  resendOtp: (email: string) =>
    api.call<OtpSentResponse>('invitation.resendOtp', { body: { email } })
})

export type InvitationService = ReturnType<typeof createInvitationService>
