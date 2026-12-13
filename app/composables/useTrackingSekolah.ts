/**
 * The two counts in the header of the Buat Tautan page.
 *
 * SAMPLE DATA: the backend contract has no endpoint for "tautan aktif" or "telah terdaftar". Both numbers are
 * invented (they are what the Figma shows). When an endpoint exists, replace the body with a call through `useApi()`.
 */
export interface TrackingStats {
  activeLinks: number
  registered: number
  /** True while the numbers are sample data; the page shows a "Data contoh" note */
  isSample: boolean
}

export const useTrackingSekolah = (): TrackingStats => ({ activeLinks: 142, registered: 389, isSample: true })
