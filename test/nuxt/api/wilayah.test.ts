import { describe, expect, it, vi } from 'vitest'
import { isApiError } from '~/api/core/errors'
import { createWilayahService, WILAYAH_PROVINCES_PATH } from '~/api/services/wilayah.service'
import { httpError, networkError } from '../utils/mockBackend'

/** The service takes the fetch function as a parameter, so nothing here touches the network. */
const serviceWith = (impl: () => unknown) => {
  const fetchImpl = vi.fn(impl) as unknown as typeof $fetch
  return { fetchImpl, service: createWilayahService(fetchImpl) }
}

describe('wilayah service', () => {
  it('asks our own proxy route, not wilayah.id (no CORS there)', async () => {
    const { fetchImpl, service } = serviceWith(async () => ({ data: [] }))
    await service.listProvinces()

    expect(WILAYAH_PROVINCES_PATH).toBe('/api/wilayah/provinces')
    expect(fetchImpl).toHaveBeenCalledWith('/api/wilayah/provinces', expect.objectContaining({ retry: 0 }))
  })

  it('returns the provinces and drops malformed entries', async () => {
    const { service } = serviceWith(async () => ({
      data: [{ code: '32', name: 'Jawa Barat' }, { code: 33 }, null, { name: 'Tanpa kode' }, { code: '11', name: 'Aceh' }]
    }))

    expect(await service.listProvinces()).toEqual([
      { code: '32', name: 'Jawa Barat' },
      { code: '11', name: 'Aceh' }
    ])
  })

  it('returns an empty list for an unexpected body', async () => {
    expect(await serviceWith(async () => ({ nope: true })).service.listProvinces()).toEqual([])
    expect(await serviceWith(async () => null).service.listProvinces()).toEqual([])
  })

  it('turns failures into ApiError', async () => {
    const unavailable = serviceWith(async () => { throw httpError(502) })
    const error = await unavailable.service.listProvinces().catch((e: unknown) => e)
    expect(isApiError(error) && error.kind).toBe('unavailable')

    const offline = serviceWith(async () => { throw networkError() })
    const offlineError = await offline.service.listProvinces().catch((e: unknown) => e)
    expect(isApiError(offlineError) && offlineError.kind).toBe('network')
  })
})
