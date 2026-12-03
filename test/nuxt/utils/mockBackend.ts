import type { SessionResponse, UserRole } from '~/api/types/auth'

/**
 * Fake `$fetch` for tests. Nothing here reaches a real backend.
 * Supports both call styles used in the app: `$fetch(url, opts)` and `$fetch.raw(url, opts)`.
 *
 * `$fetch` is a Nuxt auto-import, so `vi.stubGlobal` does not reach it. Each test file mocks the import once:
 *
 *   mockNuxtImport('$fetch', async () => (await import('./utils/mockBackend')).fetchProxy)
 *
 * and then calls `installFetch(handler)` in each test.
 */

export interface RecordedCall {
  method: string
  url: string
  headers: Record<string, string>
  query?: Record<string, unknown>
  body?: unknown
}

export interface FakeResponse {
  status?: number
  data?: unknown
}

export type FakeHandler = (call: RecordedCall) => FakeResponse | Promise<FakeResponse>

interface FakeFetchOptions {
  method?: string
  headers?: Record<string, string>
  query?: Record<string, unknown>
  params?: Record<string, unknown>
  body?: unknown
}

/** Mimics the shape of ofetch's FetchError for non-2xx responses. */
export const httpError = (status: number, data?: unknown, message = `[${status}] error`) =>
  Object.assign(new Error(message), { name: 'FetchError', status, statusCode: status, data })

/** Mimics a network failure (no response at all). */
export const networkError = () =>
  Object.assign(new TypeError('Failed to fetch'), { name: 'FetchError' })

const lowerKeys = (headers: Record<string, string> = {}) =>
  Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]))

export function installFetch(handler: FakeHandler) {
  const calls: RecordedCall[] = []

  const run = async (url: string, opts: FakeFetchOptions = {}) => {
    const call: RecordedCall = {
      method: (opts.method ?? 'GET').toUpperCase(),
      url,
      headers: lowerKeys(opts.headers),
      query: opts.query ?? opts.params,
      body: opts.body
    }
    calls.push(call)
    const res = await handler(call)
    return { status: res.status ?? 200, data: res.data }
  }

  current.run = run
  return { calls }
}

type Runner = (url: string, opts?: FakeFetchOptions) => Promise<{ status: number, data: unknown }>
const current: { run: Runner } = {
  run: async () => { throw new Error('installFetch() was not called in this test') }
}

/** Stable object that the mocked `$fetch` import resolves to; it delegates to the handler from `installFetch`. */
export const fetchProxy = Object.assign(
  async (url: string, opts?: FakeFetchOptions) => (await current.run(url, opts)).data,
  {
    raw: async (url: string, opts?: FakeFetchOptions) => {
      const { status, data } = await current.run(url, opts)
      return { status, _data: data }
    }
  }
)

export const BASE_URL = 'http://localhost:8080'

/** A SessionResponse like the contract's example (#21). `role` is a plain string so tests can try unknown roles. */
export const sessionResponse = (role = 'admin_sekolah'): SessionResponse => ({
  access_token: 'access-1',
  refresh_token: 'refresh-1',
  expires_in: 900,
  account_status: 'active',
  onboarding_status: 'need_sekolah_data',
  user: { id: 'u1', email: 'a@b.id', name: 'Nama', role: role as UserRole }
})

export const AUTH_KEYS = ['auth_token', 'refresh_token', 'expires_in', 'user']

export const readStored = (storage: Storage) =>
  Object.fromEntries(AUTH_KEYS.map(k => [k, storage.getItem(k)]))
