/** Provinces from wilayah.id, relayed by `server/api/wilayah/provinces.get.ts` (the shape wilayah.id returns). */
export interface WilayahProvince {
  /** Two-digit code, e.g. "32" */
  code: string
  name: string
}

export interface WilayahProvincesResponse {
  data: WilayahProvince[]
}
