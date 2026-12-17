/**
 * Region types (#29-#32). The contract shows `{}` (gap G6); this shape is the running backend's
 * (checked 2026-12-16: `GET /api/v1/regions/provinces` and `/regencies?parent_id=32`).
 */
export interface Region {
  /** e.g. "32" (province), "32.75" (regency) */
  code: string
  name: string
}

export interface RegionListResponse {
  data: Region[]
}

export interface RegionChildQuery {
  /** Parent region code: province for regencies, regency for districts, district for villages */
  parent_id: string
}
