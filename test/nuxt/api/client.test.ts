import { describe, expect, it, vi } from 'vitest'
import { createApiClient } from '~/api/core/client'
import type { ApiClientDeps, RawFetch, RawFetchInit } from '~/api/core/client'
import { isApiError } from '~/api/core/errors'
import { httpError, networkError } from '../utils/mockBackend'

type Reply = { status?: number, data?: unknown } | Error

/** Fetch fake that answers from a queue (or a function) and records every call. */
const fakeFetch = (replies: Reply[] | ((n: number, init: RawFetchInit) => Reply)) => {
  const calls: Array<{ url: string, init: RawFetchInit }> = []
  const impl: RawFetch = async (url, init) => {
    const n = calls.push({ url, init }) - 1
    const reply = typeof replies === 'function' ? replies(n, init) : (replies[n] ?? replies.at(-1)!)
    if (reply instanceof Error) throw reply
    return { status: reply.status ?? 200, _data: reply.data }
  }
  return { impl, calls }
}

const make = (fetchImpl: RawFetch, overrides: Partial<ApiClientDeps> = {}) => {
  const state = { token: 'access-1' as string | null }
  const onSessionExpired = vi.fn()
  const client = createApiClient({
    baseURL: 'http://api.test/',
    getAccessToken: () => state.token,
    onSessionExpired,
    fetchImpl,
    ...overrides
  })
  return { client, state, onSessionExpired }
}

describe('createApiClient: URL and headers', () => {
  it('joins the host and the path verbatim (trailing slash on the host is dropped)', async () => {
    const f = fakeFetch([{ data: {} }])
    await make(f.impl).client.request('GET', '/api/v1/schools/me')
    expect(f.calls[0]!.url).toBe('http://api.test/api/v1/schools/me')
  })

  it('does not add /api/v1 to /auth paths', async () => {
    const f = fakeFetch([{ data: {} }])
    await make(f.impl).client.request('POST', '/auth/internal/login', { auth: 'none' })
    expect(f.calls[0]!.url).toBe('http://api.test/auth/internal/login')
  })

  it('sends Bearer <access token> by default and Accept: application/json', async () => {
    const f = fakeFetch([{ data: {} }])
    await make(f.impl).client.request('GET', '/x')
    expect(f.calls[0]!.init.headers).toEqual({ Accept: 'application/json', Authorization: 'Bearer access-1' })
  })

  it('sends NO token on public calls, even when a session exists', async () => {
    const f = fakeFetch([{ data: {} }])
    await make(f.impl).client.request('GET', '/x', { auth: 'none' })
    expect(f.calls[0]!.init.headers.Authorization).toBeUndefined()
  })

  it('sends the temp token instead of the access token and never reads the session', async () => {
    const f = fakeFetch([{ data: {} }])
    const getAccessToken = vi.fn(() => 'access-1')
    await make(f.impl, { getAccessToken }).client.request('PUT', '/x', { auth: { temp: 'temp-9' } })
    expect(f.calls[0]!.init.headers.Authorization).toBe('Bearer temp-9')
    expect(getAccessToken).not.toHaveBeenCalled()
  })

  it('fails with kind "unauthenticated" BEFORE any network call when there is no access token', async () => {
    const f = fakeFetch([{ data: {} }])
    const { client, state } = make(f.impl)
    state.token = null

    await expect(client.request('GET', '/x')).rejects.toMatchObject({ kind: 'unauthenticated', status: null })
    expect(f.calls).toHaveLength(0)
  })

  it('sets JSON Content-Type for object bodies only', async () => {
    const f = fakeFetch([{ data: {} }])
    const { client } = make(f.impl)
    await client.request('POST', '/x', { auth: 'none', body: { a: 1 } })
    await client.request('GET', '/x', { auth: 'none' })

    expect(f.calls[0]!.init.headers['Content-Type']).toBe('application/json')
    expect(f.calls[1]!.init.headers['Content-Type']).toBeUndefined()
  })

  it('never sets Content-Type for FormData', async () => {
    const f = fakeFetch([{ data: {} }])
    const body = new FormData()
    body.append('nama', 'SD 1')
    await make(f.impl).client.request('POST', '/x', { body })

    expect(f.calls[0]!.init.headers['Content-Type']).toBeUndefined()
    expect(f.calls[0]!.init.body).toBe(body)
  })

  it('drops undefined query values', async () => {
    const f = fakeFetch([{ data: {} }])
    await make(f.impl).client.request('GET', '/x', { auth: 'none', query: { page: 2, search: undefined } })
    expect(f.calls[0]!.init.query).toEqual({ page: 2 })
  })

  it('disables ofetch retry and applies a timeout (default and per call)', async () => {
    const f = fakeFetch([{ data: {} }])
    const { client } = make(f.impl, { defaultTimeoutMs: 5000 })
    await client.request('GET', '/x', { auth: 'none' })
    await client.request('GET', '/x', { auth: 'none', timeoutMs: 60_000 })

    expect(f.calls[0]!.init.retry).toBe(0)
    expect(f.calls[0]!.init.timeout).toBe(5000)
    expect(f.calls[1]!.init.timeout).toBe(60_000)
  })

  it('passes the AbortSignal through: aborting it aborts the request', async () => {
    const f = fakeFetch([{ data: {} }])
    const controller = new AbortController()
    await make(f.impl).client.request('GET', '/x', { auth: 'none', signal: controller.signal })
    const sent = f.calls[0]!.init.signal!
    expect(sent.aborted).toBe(false)
    controller.abort()
    expect(sent.aborted).toBe(true)
  })

  it('keeps the timeout when a signal is given (ofetch drops it then)', async () => {
    const f = fakeFetch([{ data: {} }])
    await make(f.impl).client.request('GET', '/x', { auth: 'none', signal: new AbortController().signal, timeoutMs: 10 })
    const sent = f.calls[0]!.init.signal!
    await new Promise(resolve => setTimeout(resolve, 50))
    expect(sent.aborted).toBe(true)
    expect((sent.reason as Error).name).toBe('TimeoutError')
  })
})

describe('createApiClient: responses and errors', () => {
  it('request() returns the body, raw() also returns the status', async () => {
    const f = fakeFetch([{ status: 202, data: { temp_token: 't' } }])
    const { client } = make(f.impl)

    expect(await client.raw('POST', '/x', { auth: 'none' })).toEqual({ status: 202, data: { temp_token: 't' } })
    expect(await client.request('POST', '/x', { auth: 'none' })).toEqual({ temp_token: 't' })
  })

  it('throws ApiError with kind, status, code and message', async () => {
    const f = fakeFetch([httpError(409, { code: 'duplicate', message: 'Sudah ada' })])
    const error = await make(f.impl).client.request('POST', '/x', { auth: 'none' }).catch((e: unknown) => e)

    expect(isApiError(error)).toBe(true)
    expect(error).toMatchObject({ kind: 'conflict', status: 409, code: 'duplicate', serverMessage: 'Sudah ada', endpoint: '/x' })
  })

  it('maps a network failure to kind "network"', async () => {
    const f = fakeFetch([networkError()])
    await expect(make(f.impl).client.request('GET', '/x', { auth: 'none' })).rejects.toMatchObject({ kind: 'network', status: null })
  })

  it('does not touch the session on 401 from a public call (wrong credentials, not an expired session)', async () => {
    const refreshSession = vi.fn(async () => true)
    const f = fakeFetch([httpError(401)])
    const { client, onSessionExpired } = make(f.impl, { refreshSession })

    await expect(client.request('POST', '/auth/internal/login', { auth: 'none' })).rejects.toMatchObject({ status: 401 })
    expect(refreshSession).not.toHaveBeenCalled()
    expect(onSessionExpired).not.toHaveBeenCalled()
    expect(f.calls).toHaveLength(1)
  })

  it('does not refresh or end the session on 401 with a temp token', async () => {
    const refreshSession = vi.fn(async () => true)
    const f = fakeFetch([httpError(401)])
    const { client, onSessionExpired } = make(f.impl, { refreshSession })

    await expect(client.request('PUT', '/auth/internal/update-password', { auth: { temp: 't' } })).rejects.toMatchObject({ status: 401 })
    expect(refreshSession).not.toHaveBeenCalled()
    expect(onSessionExpired).not.toHaveBeenCalled()
  })

  it('403 never ends the session (valid session, wrong role)', async () => {
    const f = fakeFetch([httpError(403)])
    const { client, onSessionExpired } = make(f.impl, { refreshSession: async () => true })

    await expect(client.request('GET', '/x')).rejects.toMatchObject({ kind: 'forbidden' })
    expect(onSessionExpired).not.toHaveBeenCalled()
  })
})

describe('createApiClient: 401 without refresh available (current fallback)', () => {
  it('ends the session once and throws the 401', async () => {
    const f = fakeFetch([httpError(401)])
    const { client, onSessionExpired } = make(f.impl)

    await expect(client.request('GET', '/x')).rejects.toMatchObject({ kind: 'unauthenticated', status: 401 })
    expect(onSessionExpired).toHaveBeenCalledTimes(1)
    expect(f.calls).toHaveLength(1)
  })
})

describe('createApiClient: 401 -> refresh -> retry (injected refresh)', () => {
  it('refreshes once, retries once with the NEW token and returns the retry result', async () => {
    const f = fakeFetch(n => n === 0 ? httpError(401) : { data: { ok: true } })
    const { client, state, onSessionExpired } = make(f.impl, {
      refreshSession: async () => {
        state.token = 'access-2'
        return true
      }
    })

    expect(await client.request('GET', '/x')).toEqual({ ok: true })
    expect(f.calls).toHaveLength(2)
    expect(f.calls[0]!.init.headers.Authorization).toBe('Bearer access-1')
    expect(f.calls[1]!.init.headers.Authorization).toBe('Bearer access-2')
    expect(onSessionExpired).not.toHaveBeenCalled()
  })

  it('does not loop: a second 401 ends the session after exactly one retry', async () => {
    const f = fakeFetch([httpError(401)])
    const refreshSession = vi.fn(async () => true)
    const { client, onSessionExpired } = make(f.impl, { refreshSession })

    await expect(client.request('GET', '/x')).rejects.toMatchObject({ status: 401 })
    expect(f.calls).toHaveLength(2)
    expect(refreshSession).toHaveBeenCalledTimes(1)
    expect(onSessionExpired).toHaveBeenCalledTimes(1)
  })

  it('does not end the session when the retry fails with another error', async () => {
    const f = fakeFetch(n => n === 0 ? httpError(401) : httpError(500))
    const { client, onSessionExpired } = make(f.impl, { refreshSession: async () => true })

    await expect(client.request('GET', '/x')).rejects.toMatchObject({ kind: 'server' })
    expect(onSessionExpired).not.toHaveBeenCalled()
  })

  it('parallel 401s trigger ONE refresh and all retry', async () => {
    let release!: () => void
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const f = fakeFetch((_n, init) => init.headers.Authorization === 'Bearer access-2' ? { data: 'ok' } : httpError(401))
    const state = { token: 'access-1' as string | null }
    const refreshSession = vi.fn(async () => {
      await gate
      state.token = 'access-2'
      return true
    })
    const client = createApiClient({
      baseURL: 'http://api.test',
      getAccessToken: () => state.token,
      refreshSession,
      fetchImpl: f.impl
    })

    const all = Promise.all([client.request('GET', '/a'), client.request('GET', '/b'), client.request('GET', '/c')])
    await vi.waitFor(() => expect(f.calls).toHaveLength(3))
    release()

    expect(await all).toEqual(['ok', 'ok', 'ok'])
    expect(refreshSession).toHaveBeenCalledTimes(1)
    expect(f.calls).toHaveLength(6)
  })

  it('a definitive refresh failure ends the session ONCE (even with parallel calls) and throws the 401', async () => {
    const f = fakeFetch([httpError(401)])
    const refreshSession = vi.fn(async () => false)
    const { client, onSessionExpired } = make(f.impl, { refreshSession })

    const results = await Promise.allSettled([client.request('GET', '/a'), client.request('GET', '/b')])

    expect(results.map(r => r.status)).toEqual(['rejected', 'rejected'])
    expect(refreshSession).toHaveBeenCalledTimes(1)
    expect(onSessionExpired).toHaveBeenCalledTimes(1)
    expect(f.calls).toHaveLength(2)
  })

  it('a transient refresh failure (network) keeps the session and surfaces a network error', async () => {
    const f = fakeFetch([httpError(401)])
    const { client, onSessionExpired } = make(f.impl, {
      refreshSession: async () => {
        throw networkError()
      }
    })

    await expect(client.request('GET', '/x')).rejects.toMatchObject({ kind: 'network' })
    expect(onSessionExpired).not.toHaveBeenCalled()
  })

  it('allows a new refresh after the previous one finished', async () => {
    const f = fakeFetch(n => n % 2 === 0 ? httpError(401) : { data: 'ok' })
    const refreshSession = vi.fn(async () => true)
    const { client } = make(f.impl, { refreshSession })

    await client.request('GET', '/a')
    await client.request('GET', '/b')
    expect(refreshSession).toHaveBeenCalledTimes(2)
  })

  it('noRefresh skips the refresh path', async () => {
    const f = fakeFetch([httpError(401)])
    const refreshSession = vi.fn(async () => true)
    const { client, onSessionExpired } = make(f.impl, { refreshSession })

    await expect(client.request('GET', '/x', { noRefresh: true })).rejects.toMatchObject({ status: 401 })
    expect(refreshSession).not.toHaveBeenCalled()
    expect(f.calls).toHaveLength(1)
    expect(onSessionExpired).not.toHaveBeenCalled()
  })
})

describe('createApiClient: call() by manifest key', () => {
  it('takes method, path and auth from the manifest', async () => {
    const f = fakeFetch([{ data: {} }])
    await make(f.impl).client.call('invitation.validate', { query: { token: 't' } })

    expect(f.calls[0]!.url).toBe('http://api.test/api/v1/schools/invitation/validate')
    expect(f.calls[0]!.init.method).toBe('GET')
    expect(f.calls[0]!.init.headers.Authorization).toBeUndefined()
  })

  it('uses bearer for protected endpoints and fills {params} (URL-encoded)', async () => {
    const f = fakeFetch([{ data: {} }])
    await make(f.impl).client.call('educator.deleteSchedule', { params: { id: 'a/b', schedule_id: 7 } })

    expect(f.calls[0]!.url).toBe('http://api.test/api/v1/schools/me/educators/a%2Fb/schedules/7')
    expect(f.calls[0]!.init.method).toBe('DELETE')
    expect(f.calls[0]!.init.headers.Authorization).toBe('Bearer access-1')
  })

  it('requires a temp token for the temp endpoint and sends it as Bearer', async () => {
    const f = fakeFetch([{ data: {} }])
    const { client } = make(f.impl)

    await expect(client.call('auth.updatePassword', { body: {} })).rejects.toThrow('needs a tempToken')
    await client.call('auth.updatePassword', { tempToken: 'temp-9', body: {} })
    expect(f.calls[0]!.init.headers.Authorization).toBe('Bearer temp-9')
    expect(f.calls[0]!.init.method).toBe('PUT')
  })

  it('throws when a path parameter is missing, before any request', async () => {
    const f = fakeFetch([{ data: {} }])
    await expect(make(f.impl).client.call('school.get')).rejects.toThrow('Missing path parameter "id"')
    expect(f.calls).toHaveLength(0)
  })
})
