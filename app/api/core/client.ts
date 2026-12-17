/**
 * Central API client (architecture Part 2, Part 4, Part 5).
 *
 * - Plain function, no Nuxt or Vue imports, so it is unit-testable with an injected fetch.
 * - Headers per auth mode: public calls never carry a token; the temporary token is only sent when the caller passes it.
 * - No automatic ofetch retry (`retry: 0`).
 * - 401 on a Bearer call: if `refreshSession` is injected, refresh once (single-flight) and retry the call once;
 *   otherwise end the session. The real refresh endpoint is NOT known (contract gap G1), so the app injects none yet.
 */
import { ApiError, isApiError, normalizeError } from './errors'
import { buildPath, ENDPOINTS } from './endpoints'
import type { EndpointKey, HttpMethod } from './endpoints'

export type AuthMode =
  | 'none' // public endpoint: no Authorization header, even if a session exists
  | 'bearer' // access token from the session
  | { temp: string } // temporary token (update-password, #4); never an access token

export type QueryValue = string | number | boolean | undefined

export interface RequestOptions {
  /** Default 'bearer' */
  auth?: AuthMode
  query?: Record<string, QueryValue>
  /** JSON-serializable object, or FormData for multipart (the browser sets the boundary) */
  body?: unknown
  signal?: AbortSignal
  timeoutMs?: number
  /** Never run the 401 -> refresh -> retry path for this call */
  noRefresh?: boolean
}

export interface CallOptions extends Omit<RequestOptions, 'auth'> {
  /** Values for `{placeholders}` in the manifest path */
  params?: Record<string, string | number>
  /** Required for endpoints whose manifest auth is `temp`; ignored otherwise */
  tempToken?: string
}

export interface RawResponse<T> {
  status: number
  data: T
}

export interface ApiClient {
  request: <T>(method: HttpMethod, path: string, opts?: RequestOptions) => Promise<T>
  /** Same, but also returns the HTTP status (login 200 vs 202) */
  raw: <T>(method: HttpMethod, path: string, opts?: RequestOptions) => Promise<RawResponse<T>>
  /** Request by manifest key: method, path and auth mode come from ENDPOINTS only */
  call: <T>(key: EndpointKey, opts?: CallOptions) => Promise<T>
  callRaw: <T>(key: EndpointKey, opts?: CallOptions) => Promise<RawResponse<T>>
}

/** The slice of `$fetch.raw` the client needs */
export interface RawFetchInit {
  method: HttpMethod
  headers: Record<string, string>
  query?: Record<string, QueryValue>
  body?: BodyInit | Record<string, unknown> | null
  signal?: AbortSignal
  timeout?: number
  retry: 0
}
export type RawFetch = (url: string, init: RawFetchInit) => Promise<{ status: number, _data?: unknown }>

export interface ApiClientDeps {
  /** Host only, e.g. http://localhost:8080 (no /api/v1) */
  baseURL: string
  getAccessToken: () => string | null
  /**
   * Resolve `true` when a new access token is now stored, `false` when the refresh was definitively
   * rejected (session is over), and throw when it failed transiently (network, 5xx): the session is kept.
   */
  refreshSession?: () => Promise<boolean>
  /** Called when the session is over (refresh rejected, or 401 with no refresh available) */
  onSessionExpired?: () => void
  /** Injected in tests. Defaults to Nuxt's `$fetch.raw`. */
  fetchImpl?: RawFetch
  defaultTimeoutMs?: number
}

const DEFAULT_TIMEOUT_MS = 15_000

const defaultFetch: RawFetch = (url, init) => $fetch.raw(url, init)

const stripUndefined = (query?: Record<string, QueryValue>) => {
  if (!query) return undefined
  const entries = Object.entries(query).filter(([, v]) => v !== undefined)
  return entries.length ? Object.fromEntries(entries) : undefined
}

export function createApiClient(deps: ApiClientDeps): ApiClient {
  const baseURL = deps.baseURL.replace(/\/+$/, '')
  const fetchImpl = deps.fetchImpl ?? defaultFetch
  let refreshing: Promise<boolean> | null = null

  /** One refresh at a time: parallel 401s wait for the same promise. */
  const refreshOnce = (): Promise<boolean> => {
    refreshing ??= (async () => {
      try {
        const refreshed = await deps.refreshSession!()
        if (!refreshed) deps.onSessionExpired?.()
        return refreshed
      } finally {
        refreshing = null
      }
    })()
    return refreshing
  }

  const send = async <T>(
    method: HttpMethod,
    path: string,
    opts: RequestOptions,
    retried: boolean
  ): Promise<RawResponse<T>> => {
    const auth = opts.auth ?? 'bearer'
    const headers: Record<string, string> = { Accept: 'application/json' }

    if (auth === 'bearer') {
      const token = deps.getAccessToken()
      // No token: fail before any network call.
      if (!token) throw new ApiError({ kind: 'unauthenticated', message: 'No access token available', endpoint: path })
      headers.Authorization = `Bearer ${token}`
    } else if (typeof auth === 'object') {
      headers.Authorization = `Bearer ${auth.temp}`
    }

    // FormData: never set Content-Type, the browser adds the multipart boundary.
    const isForm = typeof FormData !== 'undefined' && opts.body instanceof FormData
    if (opts.body !== undefined && !isForm) headers['Content-Type'] = 'application/json'

    const timeoutMs = opts.timeoutMs ?? deps.defaultTimeoutMs ?? DEFAULT_TIMEOUT_MS
    // ofetch ignores `timeout` when a signal is given, so the caller's signal is merged with a timeout signal
    const signal = opts.signal ? AbortSignal.any([opts.signal, AbortSignal.timeout(timeoutMs)]) : undefined

    try {
      const res = await fetchImpl(`${baseURL}${path}`, {
        method,
        headers,
        query: stripUndefined(opts.query),
        body: opts.body as RawFetchInit['body'],
        signal,
        timeout: timeoutMs,
        retry: 0
      })
      return { status: res.status, data: res._data as T }
    } catch (e) {
      const error = normalizeError(e, path)
      const canRefresh = error.status === 401 && auth === 'bearer' && !opts.noRefresh && !retried

      if (!canRefresh) throw error
      if (!deps.refreshSession) {
        deps.onSessionExpired?.()
        throw error
      }

      let refreshed: boolean
      try {
        refreshed = await refreshOnce()
      } catch (refreshError) {
        // Transient failure: keep the session and tell the caller.
        throw normalizeError(refreshError, path)
      }
      if (!refreshed) throw error

      try {
        return await send<T>(method, path, opts, true)
      } catch (retryError) {
        if (isApiError(retryError) && retryError.status === 401) deps.onSessionExpired?.()
        throw retryError
      }
    }
  }

  const resolve = (key: EndpointKey, opts: CallOptions = {}) => {
    const def = ENDPOINTS[key]
    const { params, tempToken, ...rest } = opts
    let auth: AuthMode
    if (def.auth === 'temp') {
      if (!tempToken) throw new Error(`${key} needs a tempToken`)
      auth = { temp: tempToken }
    } else {
      auth = def.auth
    }
    return { method: def.method as HttpMethod, path: buildPath(def.path, params), options: { ...rest, auth } }
  }

  const raw: ApiClient['raw'] = <T>(method: HttpMethod, path: string, opts: RequestOptions = {}) =>
    send<T>(method, path, opts, false)

  return {
    raw,
    request: async <T>(method: HttpMethod, path: string, opts: RequestOptions = {}) =>
      (await send<T>(method, path, opts, false)).data,
    callRaw: <T>(key: EndpointKey, opts?: CallOptions) => {
      const r = resolve(key, opts)
      return raw<T>(r.method, r.path, r.options)
    },
    call: async <T>(key: EndpointKey, opts?: CallOptions) => {
      const r = resolve(key, opts)
      return (await raw<T>(r.method, r.path, r.options)).data
    }
  }
}
