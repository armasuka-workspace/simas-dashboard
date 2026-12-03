/**
 * API error model (architecture Part 8).
 * Services and the client throw `ApiError`; composables map it to UI copy.
 */

export type ApiErrorKind =
  | 'unauthenticated' // no token available client-side, or 401
  | 'forbidden' // 403
  | 'not_found' // 404
  | 'conflict' // 409
  | 'validation' // 400 (and 422 if it ever appears)
  | 'rate_limited' // 429
  | 'unavailable' // 502/503/504
  | 'server' // other 5xx
  | 'network' // fetch failed / offline / CORS
  | 'timeout'
  | 'aborted'
  | 'unexpected' // anything else (non-JSON body, unexpected status)

export interface ApiErrorInit {
  kind: ApiErrorKind
  status?: number | null
  code?: string | null
  serverMessage?: string | null
  /** Text of the underlying error (e.g. ofetch's "[POST] url: 500 ..."). Also used for `Error.message` when present. */
  message?: string
  retryAfterSeconds?: number | null
  endpoint?: string
  cause?: unknown
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  /** HTTP status, `null` for network / timeout / aborted */
  readonly status: number | null
  /** Backend `code`, only when it is a string (contract gap G4) */
  readonly code: string | null
  /** Backend `message`, only when it is a string */
  readonly serverMessage: string | null
  /** Message of the underlying error, `null` when there was none. The UI used to show this text as a fallback. */
  readonly detail: string | null
  /** From a `Retry-After` header if the backend ever sends one (G18) */
  readonly retryAfterSeconds: number | null
  readonly endpoint?: string

  constructor(init: ApiErrorInit) {
    super(init.message ?? init.serverMessage ?? init.kind, { cause: init.cause })
    this.name = 'ApiError'
    this.kind = init.kind
    this.status = init.status ?? null
    this.code = init.code ?? null
    this.serverMessage = init.serverMessage ?? null
    this.detail = init.message ?? null
    this.retryAfterSeconds = init.retryAfterSeconds ?? null
    this.endpoint = init.endpoint
  }
}

export const isApiError = (e: unknown): e is ApiError => e instanceof ApiError

const asRecord = (v: unknown): Record<string, unknown> | null =>
  typeof v === 'object' && v !== null && !Array.isArray(v) ? v as Record<string, unknown> : null

const asString = (v: unknown): string | null => (typeof v === 'string' ? v : null)

const kindFromStatus = (status: number): ApiErrorKind => {
  if (status === 401) return 'unauthenticated'
  if (status === 403) return 'forbidden'
  if (status === 404) return 'not_found'
  if (status === 409) return 'conflict'
  if (status === 400 || status === 422) return 'validation'
  if (status === 429) return 'rate_limited'
  if (status === 502 || status === 503 || status === 504) return 'unavailable'
  if (status >= 500) return 'server'
  return 'unexpected'
}

const readRetryAfter = (response: unknown): number | null => {
  const headers = asRecord(response)?.headers
  const get = asRecord(headers)?.get
  const value = typeof get === 'function' ? asString((get as (n: string) => unknown).call(headers, 'retry-after')) : null
  if (value === null) return null
  const seconds = Number(value)
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : null
}

/**
 * Turns anything thrown by `$fetch` (or the platform) into an `ApiError`. Never throws.
 * Accepts ofetch `FetchError`, `AbortError`/`TimeoutError`, `TypeError('Failed to fetch')` and unknown values.
 * Backend `code` / `message` are kept only if they are strings, so odd bodies (HTML, array, empty) are safe.
 */
export function normalizeError(e: unknown, endpoint?: string): ApiError {
  if (isApiError(e)) return e

  const err = asRecord(e)
  const rawStatus = err?.status ?? err?.statusCode
  const status = typeof rawStatus === 'number' && Number.isFinite(rawStatus) ? rawStatus : null
  const body = asRecord(err?.data)
  const code = asString(body?.code)
  const serverMessage = asString(body?.message)
  const message = (e instanceof Error ? e.message : asString(err?.message)) || undefined
  const base = { status, code, serverMessage, message, endpoint, cause: e }

  if (status !== null) {
    return new ApiError({ ...base, kind: kindFromStatus(status), retryAfterSeconds: readRetryAfter(err?.response) })
  }

  const names = [asString(err?.name), asString(asRecord(err?.cause)?.name)]
  if (names.includes('TimeoutError')) return new ApiError({ ...base, kind: 'timeout' })
  if (names.includes('AbortError')) return new ApiError({ ...base, kind: 'aborted' })
  if (e instanceof TypeError || names.includes('FetchError')) return new ApiError({ ...base, kind: 'network' })
  return new ApiError({ ...base, kind: 'unexpected' })
}
