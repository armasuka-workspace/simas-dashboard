/**
 * Region reference service (#29-#32), public. Response shape: `{ data: [{ code, name }] }` (see types/region.ts).
 * Codes must come from these lists (dropdowns), never typed text (#23).
 */
import type { ApiClient } from '../core/client'
import type { RegionListResponse } from '../types/region'

export const createRegionService = (api: ApiClient) => ({
  /** #30 */
  listProvinces: () =>
    api.call<RegionListResponse>('region.listProvinces'),

  /** #31, parent = province code */
  listRegencies: (provinceId: string) =>
    api.call<RegionListResponse>('region.listRegencies', { query: { parent_id: provinceId } }),

  /** #29, parent = regency code */
  listDistricts: (regencyId: string) =>
    api.call<RegionListResponse>('region.listDistricts', { query: { parent_id: regencyId } }),

  /** #32, parent = district code */
  listVillages: (districtId: string) =>
    api.call<RegionListResponse>('region.listVillages', { query: { parent_id: districtId } })
})

export type RegionService = ReturnType<typeof createRegionService>
