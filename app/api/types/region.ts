/**
 * Region types (#29-#32).
 * The contract shows `{}` for every region response (gap G6), so the shape is NOT invented here.
 * Tighten this when the backend provides a schema.
 */
export type RegionListResponse = unknown

export interface RegionChildQuery {
  /** Parent region code: province for regencies, regency for districts, district for villages */
  parent_id: string
}
