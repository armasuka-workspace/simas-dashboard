/**
 * wilayah.id reference data (not the SIMAS backend, so it is not in the endpoint manifest).
 * Goes through our own Nitro route because wilayah.id sends no CORS headers.
 */
import { normalizeError } from '../core/errors'
import type { WilayahProvince, WilayahProvincesResponse } from '../types/wilayah'

export const WILAYAH_PROVINCES_PATH = '/api/wilayah/provinces'

const isProvince = (value: unknown): value is WilayahProvince =>
  typeof value === 'object' && value !== null
  && typeof (value as WilayahProvince).code === 'string'
  && typeof (value as WilayahProvince).name === 'string'

export const createWilayahService = (fetchImpl: typeof $fetch = $fetch) => ({
  listProvinces: async (): Promise<WilayahProvince[]> => {
    try {
      const body = await fetchImpl<WilayahProvincesResponse>(WILAYAH_PROVINCES_PATH, { timeout: 15_000, retry: 0 })
      return Array.isArray(body?.data) ? body.data.filter(isProvince) : []
    } catch (e) {
      throw normalizeError(e, WILAYAH_PROVINCES_PATH)
    }
  }
})

export type WilayahService = ReturnType<typeof createWilayahService>
