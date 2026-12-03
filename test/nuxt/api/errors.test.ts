import { describe, expect, it } from 'vitest'
import { ApiError, isApiError, normalizeError } from '~/api/core/errors'
import type { ApiErrorKind } from '~/api/core/errors'
import { httpError, networkError } from '../utils/mockBackend'

describe('normalizeError: status to kind', () => {
  it.each<[number, ApiErrorKind]>([
    [400, 'validation'],
    [401, 'unauthenticated'],
    [403, 'forbidden'],
    [404, 'not_found'],
    [409, 'conflict'],
    [422, 'validation'],
    [429, 'rate_limited'],
    [500, 'server'],
    [502, 'unavailable'],
    [503, 'unavailable'],
    [504, 'unavailable'],
    [418, 'unexpected']
  ])('%i -> %s', (status, kind) => {
    const err = normalizeError(httpError(status))
    expect(err.kind).toBe(kind)
    expect(err.status).toBe(status)
  })

  it('reads `statusCode` as well as `status`', () => {
    expect(normalizeError({ statusCode: 403 }).kind).toBe('forbidden')
  })
})

describe('normalizeError: body', () => {
  it('keeps string code and message', () => {
    const err = normalizeError(httpError(400, { code: 'invalid_request', message: 'Field wajib' }))
    expect(err.code).toBe('invalid_request')
    expect(err.serverMessage).toBe('Field wajib')
  })

  it.each([
    ['HTML page', '<html>502</html>'],
    ['empty body', undefined],
    ['array', ['a', 'b']],
    ['null', null],
    ['non-string fields', { code: 12, message: { text: 'x' } }]
  ])('does not throw on %s and exposes no code/message', (_label, data) => {
    const err = normalizeError(httpError(500, data))
    expect(err.code).toBeNull()
    expect(err.serverMessage).toBeNull()
  })

  it('keeps the underlying message as `detail` (the fallback text the UI showed before)', () => {
    const err = normalizeError(httpError(500, undefined, 'boom'))
    expect(err.detail).toBe('boom')
    expect(err.message).toBe('boom')
  })

  it('has no detail when nothing was thrown with a message', () => {
    expect(normalizeError(undefined).detail).toBeNull()
  })

  it('prefers the server message for Error.message when there is no other text', () => {
    expect(new ApiError({ kind: 'validation', serverMessage: 'dari server' }).message).toBe('dari server')
  })
})

describe('normalizeError: no HTTP status', () => {
  it('maps a failed fetch to network', () => {
    const err = normalizeError(networkError())
    expect(err.kind).toBe('network')
    expect(err.status).toBeNull()
  })

  it('maps TypeError to network', () => {
    expect(normalizeError(new TypeError('Failed to fetch')).kind).toBe('network')
  })

  it('maps TimeoutError (also as a cause) to timeout', () => {
    expect(normalizeError(Object.assign(new Error('t'), { name: 'TimeoutError' })).kind).toBe('timeout')
    expect(normalizeError(Object.assign(new Error('t'), { name: 'FetchError', cause: { name: 'TimeoutError' } })).kind).toBe('timeout')
  })

  it('maps AbortError to aborted', () => {
    expect(normalizeError(Object.assign(new Error('a'), { name: 'AbortError' })).kind).toBe('aborted')
  })

  it.each([['a string', 'oops'], ['undefined', undefined], ['null', null], ['a number', 7]])('maps %s to unexpected', (_l, value) => {
    expect(normalizeError(value).kind).toBe('unexpected')
  })
})

describe('normalizeError: misc', () => {
  it('returns an ApiError unchanged', () => {
    const original = new ApiError({ kind: 'conflict', status: 409 })
    expect(normalizeError(original)).toBe(original)
    expect(isApiError(original)).toBe(true)
    expect(isApiError(new Error('x'))).toBe(false)
  })

  it('records the endpoint for logs', () => {
    expect(normalizeError(httpError(500), '/x').endpoint).toBe('/x')
  })

  it('reads Retry-After when present and sane', () => {
    const withHeader = (value: string) =>
      Object.assign(httpError(429), { response: { headers: new Headers({ 'retry-after': value }) } })
    expect(normalizeError(withHeader('30')).retryAfterSeconds).toBe(30)
    expect(normalizeError(withHeader('soon')).retryAfterSeconds).toBeNull()
    expect(normalizeError(httpError(429)).retryAfterSeconds).toBeNull()
  })
})
