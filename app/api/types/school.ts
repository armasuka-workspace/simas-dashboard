/**
 * School types. `Sekolah` is the response model of #25 (GET /api/v1/schools/me).
 * Names stay in the backend's snake_case. Only `id` is required: a school that has not submitted its data yet
 * (#23) may come back with most fields empty, and the UI shows "-" for those.
 */
export interface Sekolah {
  id: string
  nama?: string
  npsn?: string
  email?: string
  jenjang?: string
  alamat?: string
  provinsi_id?: string
  kabupaten_kota_id?: string
  kecamatan_id?: string
  desa_id?: string
  kode_pos?: string
  telepon?: string
  website?: string
  status?: string
  logo_url?: string
  foto_gedung_url?: string
}
