import { describe, expect, it } from 'vitest'
import { createApiClient } from '~/api/core/client'
import type { RawFetch, RawFetchInit } from '~/api/core/client'
import { createAdminService } from '~/api/services/admin.service'
import { createAuthService } from '~/api/services/auth.service'
import { createInvitationService } from '~/api/services/invitation.service'
import { createRegionService } from '~/api/services/region.service'
import { createSchoolService } from '~/api/services/school.service'

/** Services run on the real client with a recording fake fetch: nothing here hits a backend. */
const setup = (reply: { status?: number, data?: unknown } = { data: {} }) => {
  const calls: Array<{ url: string, init: RawFetchInit }> = []
  const fetchImpl: RawFetch = async (url, init) => {
    calls.push({ url, init })
    return { status: reply.status ?? 200, _data: reply.data }
  }
  const client = createApiClient({ baseURL: 'http://api.test', getAccessToken: () => 'access-1', fetchImpl })
  return { calls, auth: createAuthService(client), invitation: createInvitationService(client), region: createRegionService(client), admin: createAdminService(client), school: createSchoolService(client) }
}

const session = { access_token: 'a', refresh_token: 'r', expires_in: 900, user: { id: '1', role: 'admin_sekolah' } }

describe('auth service', () => {
  it('#1 loginCentral: POST /auth/central/login, public', async () => {
    const { calls, auth } = setup({ data: session })
    await auth.loginCentral({ email: 'a@b.id', password: 'x' })

    expect(calls[0]!.url).toBe('http://api.test/auth/central/login')
    expect(calls[0]!.init.method).toBe('POST')
    expect(calls[0]!.init.headers.Authorization).toBeUndefined()
    expect(calls[0]!.init.body).toEqual({ email: 'a@b.id', password: 'x' })
  })

  it('#2 registerSuperAdmin: POST /auth/central/register with the access token', async () => {
    const { calls, auth } = setup({ status: 201, data: session })
    await auth.registerSuperAdmin({ email: 'a@b.id', name: 'Admin', password: 'x' })

    expect(calls[0]!.url).toBe('http://api.test/auth/central/register')
    expect(calls[0]!.init.headers.Authorization).toBe('Bearer access-1')
  })

  it('#3 loginInternal: POST /auth/internal/login, public; 200 is a session', async () => {
    const { calls, auth } = setup({ data: session })
    const outcome = await auth.loginInternal({ identifier: 'a@b.id', password: 'x' })

    expect(calls[0]!.url).toBe('http://api.test/auth/internal/login')
    expect(calls[0]!.init.headers.Authorization).toBeUndefined()
    expect(outcome).toEqual({ kind: 'session', session })
  })

  it('#3 HTTP 202 is a separate outcome with the temp token, never a session', async () => {
    const { auth } = setup({ status: 202, data: { account_state: 'force_password_update', expires_in: 300, temp_token: 'temp-1' } })
    expect(await auth.loginInternal({ identifier: 'a', password: 'x' })).toEqual({
      kind: 'force_password_update',
      tempToken: 'temp-1',
      accountState: 'force_password_update',
      expiresIn: 300
    })
  })

  it('#3 the HTTP status decides: a 200 body that happens to contain temp_token is still a session', async () => {
    const { auth } = setup({ status: 200, data: { ...session, temp_token: 'ignored' } })
    expect((await auth.loginInternal({ identifier: 'a', password: 'x' })).kind).toBe('session')
  })

  it('#3 a 202 without temp_token fails loudly instead of being treated as a login', async () => {
    const { auth } = setup({ status: 202, data: { message: 'hmm' } })
    await expect(auth.loginInternal({ identifier: 'a', password: 'x' })).rejects.toMatchObject({ kind: 'unexpected', status: 202 })
  })

  it('#4 updatePassword: PUT with the TEMP token as Bearer, not the access token', async () => {
    const { calls, auth } = setup({ data: session })
    await auth.updatePassword('temp-9', { old_password: 'a', new_password: 'b', confirm_password: 'b' })

    expect(calls[0]!.url).toBe('http://api.test/auth/internal/update-password')
    expect(calls[0]!.init.method).toBe('PUT')
    expect(calls[0]!.init.headers.Authorization).toBe('Bearer temp-9')
    expect(calls[0]!.init.body).toEqual({ old_password: 'a', new_password: 'b', confirm_password: 'b' })
  })
})

describe('invitation service (all public)', () => {
  it('#19 validate: GET with the token as query', async () => {
    const { calls, invitation } = setup()
    await invitation.validate('tok-1')

    expect(calls[0]!.url).toBe('http://api.test/api/v1/schools/invitation/validate')
    expect(calls[0]!.init.method).toBe('GET')
    expect(calls[0]!.init.query).toEqual({ token: 'tok-1' })
    expect(calls[0]!.init.headers.Authorization).toBeUndefined()
  })

  it('#20 register: POST the body unchanged', async () => {
    const { calls, invitation } = setup()
    const body = {
      token: 't', email: 'a@b.id', password: 'x', school_name: 'SD', no_whatsapp: '0812345678',
      pernyataan_perwakilan: true, setuju_syarat_ketentuan: true
    }
    await invitation.register(body)

    expect(calls[0]!.url).toBe('http://api.test/api/v1/schools/invitation/register')
    expect(calls[0]!.init.method).toBe('POST')
    expect(calls[0]!.init.body).toEqual(body)
    expect(calls[0]!.init.headers.Authorization).toBeUndefined()
  })

  it('#21 verifyOtp and #22 resendOtp: POST, public', async () => {
    const { calls, invitation } = setup()
    await invitation.verifyOtp({ email: 'a@b.id', otp_code: 'A3B9C1' })
    await invitation.resendOtp('a@b.id')

    expect(calls.map(c => c.url)).toEqual([
      'http://api.test/api/v1/schools/invitation/verify-otp',
      'http://api.test/api/v1/schools/invitation/resend-otp'
    ])
    expect(calls[0]!.init.body).toEqual({ email: 'a@b.id', otp_code: 'A3B9C1' })
    expect(calls[1]!.init.body).toEqual({ email: 'a@b.id' })
    expect(calls.every(c => c.init.headers.Authorization === undefined)).toBe(true)
  })
})

describe('region service (all public)', () => {
  it('#30 provinces has no parent', async () => {
    const { calls, region } = setup()
    await region.listProvinces()

    expect(calls[0]!.url).toBe('http://api.test/api/v1/regions/provinces')
    expect(calls[0]!.init.query).toBeUndefined()
  })

  it('#31 #29 #32 pass the parent code as parent_id', async () => {
    const { calls, region } = setup()
    await region.listRegencies('32')
    await region.listDistricts('32.73')
    await region.listVillages('32.73.01')

    expect(calls.map(c => c.url)).toEqual([
      'http://api.test/api/v1/regions/regencies',
      'http://api.test/api/v1/regions/districts',
      'http://api.test/api/v1/regions/villages'
    ])
    expect(calls.map(c => c.init.query)).toEqual([{ parent_id: '32' }, { parent_id: '32.73' }, { parent_id: '32.73.01' }])
    expect(calls.every(c => c.init.headers.Authorization === undefined)).toBe(true)
  })
})

describe('admin service', () => {
  it('#12 createSchoolInvitation: POST with the access token', async () => {
    const { calls, admin } = setup({ status: 201, data: { message: 'ok', email: 'a@b.id' } })
    await admin.createSchoolInvitation({ email: 'a@b.id', name: 'Admin Sekolah Baru' })

    expect(calls[0]!.url).toBe('http://api.test/api/v1/admin/schools/invitation')
    expect(calls[0]!.init.method).toBe('POST')
    expect(calls[0]!.init.headers.Authorization).toBe('Bearer access-1')
  })
})

describe('school service', () => {
  it('#25 getMine: GET /api/v1/schools/me with the access token', async () => {
    const { calls, school } = setup({ data: { id: 's-1', nama: 'SD Mardi Yuana', npsn: '12345678' } })
    expect(await school.getMine()).toEqual({ id: 's-1', nama: 'SD Mardi Yuana', npsn: '12345678' })

    expect(calls[0]!.url).toBe('http://api.test/api/v1/schools/me')
    expect(calls[0]!.init.method).toBe('GET')
    expect(calls[0]!.init.headers.Authorization).toBe('Bearer access-1')
  })

  it('#5 list: GET /api/v1/schools with the filters as query, empty ones left out', async () => {
    const { calls, school } = setup({ data: { data: [], total: 0, page: 1, limit: 5, total_pages: 0 } })
    await school.list({ search: 'merdeka', status: 'menunggu_verifikasi', page: 2, limit: 5 })
    await school.list({ search: '', status: '', page: 1, limit: 5 })

    expect(calls[0]!.url).toBe('http://api.test/api/v1/schools')
    expect(calls[0]!.init.method).toBe('GET')
    expect(calls[0]!.init.headers.Authorization).toBe('Bearer access-1')
    expect(calls[0]!.init.query).toEqual({ search: 'merdeka', status: 'menunggu_verifikasi', page: 2, limit: 5 })
    expect(calls[1]!.init.query).toEqual({ page: 1, limit: 5 })
  })

  it('#46 summary: GET /api/v1/schools/summary with the access token', async () => {
    const { calls, school } = setup({ data: { total: 1, by_status: { approved: 1 } } })
    expect(await school.summary()).toEqual({ total: 1, by_status: { approved: 1 } })
    expect(calls[0]!.url).toBe('http://api.test/api/v1/schools/summary')
    expect(calls[0]!.init.headers.Authorization).toBe('Bearer access-1')
  })

  it('#6 get and #7 getLegalDocuments put the (encoded) id in the path', async () => {
    const { calls, school } = setup()
    await school.get('a b')
    await school.getLegalDocuments('s-1')

    expect(calls.map(c => [c.init.method, c.url])).toEqual([
      ['GET', 'http://api.test/api/v1/schools/a%20b'],
      ['GET', 'http://api.test/api/v1/schools/s-1/legal-documents']
    ])
    expect(calls.every(c => c.init.headers.Authorization === 'Bearer access-1')).toBe(true)
  })

  it('#9 verify: PUT the decision and the note as JSON', async () => {
    const { calls, school } = setup({ data: { id: 's-1', status: 'approved' } })
    expect(await school.verify('s-1', { status_baru: 'approved', catatan: 'Lengkap' })).toEqual({ id: 's-1', status: 'approved' })

    expect(calls[0]!.url).toBe('http://api.test/api/v1/schools/s-1/verify')
    expect(calls[0]!.init.method).toBe('PUT')
    expect(calls[0]!.init.headers['Content-Type']).toBe('application/json')
    expect(calls[0]!.init.body).toEqual({ status_baru: 'approved', catatan: 'Lengkap' })
  })
})
