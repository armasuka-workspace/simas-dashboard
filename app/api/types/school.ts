/**
 * School types. Names stay in the backend's snake_case.
 *
 * Source: the running backend (Swagger `/swagger/doc.json` plus real responses, checked 2026-12-16), which is newer
 * than docs/api/SIMAS_API_Contract.md for these endpoints (that document still shows `{}` responses and the old
 * verify values `aktif` / `ditolak`).
 *
 * `Sekolah` is the backend's `model.Sekolah` (#5 items, #6 `sekolah`, #9 response, #25). Only `id` is required:
 * a school that has not submitted its data yet (#23) may come back with most fields empty, and the UI shows "-".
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
  /** Storage keys of the four legal documents; empty when not uploaded. Open them through #7, never directly. */
  akta_pendirian_url?: string
  nib_url?: string
  sk_pendirian_url?: string
  siop_url?: string
  tracking_code?: string
  created_at?: string
  updated_at?: string
}

/** Every value the backend accepts for `status` on #5 and returns in `Sekolah.status` / `by_status`. */
export const SCHOOL_STATUSES = ['pengajuan', 'menunggu_verifikasi', 'needs_revision', 'approved', 'rejected', 'nonaktif'] as const
export type SchoolStatus = typeof SCHOOL_STATUSES[number]

/** #5 query. `status` is one value, a comma-separated list, or `all`; `limit` is 1-100; `search` matches name or NPSN (max 100). */
export interface SchoolListQuery {
  status?: string
  jenjang?: 'sd_mi' | 'smp_mts' | 'sma_smk_ma_mak'
  search?: string
  page?: number
  limit?: number
}

/** #5 response. Newest first (created_at DESC, id DESC). */
export interface SchoolListResponse {
  data: Sekolah[]
  total: number
  page: number
  limit: number
  total_pages: number
}

/** One status change of a school (#6 `state_logs`, newest first). */
export interface SchoolStateLog {
  id: string
  sekolah_id: string
  status_lama: string
  status_baru: string
  catatan?: string
  /** User id of the admin who made the change; absent for changes made by the system or the school */
  diproses_oleh?: string
  created_at: string
}

/** #6 response */
export interface SchoolDetailResponse {
  sekolah: Sekolah
  state_logs: SchoolStateLog[]
}

/** #7 response: presigned URLs (valid 15 minutes), one key per uploaded document */
export type LegalDocumentUrls = Partial<Record<'akta_pendirian_url' | 'nib_url' | 'sk_pendirian_url' | 'siop_url', string>>

/** GET /api/v1/schools/summary. Every status is always present (0 when empty). */
export interface SchoolSummary {
  total: number
  by_status: Record<SchoolStatus, number>
}

/** #9 decisions. `needs_revision` keeps the data and documents; the school corrects and submits again. */
export type VerifyDecision = 'approved' | 'rejected' | 'needs_revision'

/** #9 body. `catatan` is required for every decision. `field_revisi` (optional, only with needs_revision) is not used yet. */
export interface VerifySchoolBody {
  status_baru: VerifyDecision
  catatan: string
}
