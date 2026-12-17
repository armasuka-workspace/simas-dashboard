/**
 * Pure helpers for the Super Admin school review (tracking table and Proses Pendaftaran). No Vue, no Nuxt.
 */
import type { LegalDocumentUrls, Sekolah, SchoolStateLog, SchoolStatus } from '~/api/types/school'

export type StatusTone = 'pending' | 'warning' | 'success' | 'danger' | 'muted'

export interface StatusMeta {
  label: string
  tone: StatusTone
  /** One line for the Proses Pendaftaran page */
  description: string
}

/** Labels follow the Figma tracking table ("Menunggu", "Terverifikasi") and PRD 6.1 ("Perlu Revisi", "Ditolak"). */
export const SCHOOL_STATUS_META: Readonly<Record<SchoolStatus, StatusMeta>> = {
  pengajuan: { label: 'Pengajuan', tone: 'muted', description: 'Sekolah sedang melengkapi data dan dokumen.' },
  menunggu_verifikasi: { label: 'Menunggu', tone: 'pending', description: 'Data dan dokumen sekolah menunggu pemeriksaan.' },
  needs_revision: { label: 'Perlu Revisi', tone: 'warning', description: 'Sekolah diminta memperbaiki data atau dokumen.' },
  approved: { label: 'Terverifikasi', tone: 'success', description: 'Pengajuan sekolah telah disetujui.' },
  rejected: { label: 'Ditolak', tone: 'danger', description: 'Pengajuan sekolah ditolak.' },
  nonaktif: { label: 'Nonaktif', tone: 'muted', description: 'Akun sekolah dinonaktifkan.' }
}

/** An unknown status is shown as it is, never hidden or relabeled */
export const schoolStatusMeta = (status: string | undefined): StatusMeta =>
  (status && Object.hasOwn(SCHOOL_STATUS_META, status))
    ? SCHOOL_STATUS_META[status as SchoolStatus]
    : { label: status || '-', tone: 'muted', description: '' }

/** Status filter of the tracking table: `value` goes to #5 as `status` ('' = every status) */
export const STATUS_FILTER_OPTIONS: ReadonlyArray<{ value: '' | SchoolStatus, label: string }> = [
  { value: '', label: 'Semua status' },
  { value: 'menunggu_verifikasi', label: 'Menunggu' },
  { value: 'needs_revision', label: 'Perlu Revisi' },
  { value: 'approved', label: 'Terverifikasi' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'pengajuan', label: 'Pengajuan' },
  { value: 'nonaktif', label: 'Nonaktif' }
]

export type LegalDocumentKey = keyof LegalDocumentUrls

export interface LegalDocumentDef {
  key: LegalDocumentKey
  label: string
  /** Text of the "not uploaded" message (PRD EC-AS-057..060) */
  missing: string
}

/** The four documents of PRD 3.4 step 5, in that order. `key` is both the `Sekolah` field and the #7 key. */
export const LEGAL_DOCUMENTS: readonly LegalDocumentDef[] = [
  { key: 'akta_pendirian_url', label: 'Akta Sekolah/Yayasan', missing: 'Akta Sekolah belum diunggah.' },
  { key: 'nib_url', label: 'NIB', missing: 'Dokumen NIB belum diunggah.' },
  { key: 'sk_pendirian_url', label: 'SK Pendirian Sekolah', missing: 'SK Pendirian Sekolah belum diunggah.' },
  { key: 'siop_url', label: 'SIOP (Surat Izin Operasional)', missing: 'Surat Izin Operasional Sekolah belum diunggah.' }
]

/** Documents the school has not uploaded (an empty or whitespace storage key counts as missing) */
export const missingDocuments = (school: Sekolah | null | undefined): LegalDocumentDef[] =>
  LEGAL_DOCUMENTS.filter(doc => !school?.[doc.key]?.trim())

/** File name of an uploaded document (FR-AS-23 "identitas file"), from its storage key */
export const documentFileName = (key: string | undefined): string =>
  key?.trim().split('/').pop() || ''

/** Identity fields shown on the detail page (PRD 3.4 step 1) that a school must have before "Terima" */
const IDENTITY_FIELDS = ['nama', 'email', 'telepon', 'provinsi_id', 'kabupaten_kota_id'] as const

/** Why the school's identity blocks "Terima" (EC-AS-050, EC-AS-051). Empty when it is fine. */
export const identityProblems = (school: Sekolah | null | undefined): string[] => {
  const problems: string[] = []
  if (IDENTITY_FIELDS.some(f => !school?.[f]?.trim())) problems.push('Data identitas sekolah belum lengkap.')
  if (!/^\d{8}$/.test(school?.npsn ?? '')) problems.push('NPSN sekolah tidak valid.')
  return problems
}

/**
 * When the school sent its submission for review: the newest change INTO `menunggu_verifikasi`
 * (PRD 5.2 "Tanggal Pengajuan"). `null` when it never got there.
 */
export const submittedAt = (logs: readonly SchoolStateLog[]): string | null => {
  let newest: string | null = null
  for (const log of logs) {
    if (log.status_baru !== 'menunggu_verifikasi') continue
    if (newest === null || Date.parse(log.created_at) > Date.parse(newest)) newest = log.created_at
  }
  return newest
}

const WIB = 'Asia/Jakarta'
const DATE_FORMAT = new Intl.DateTimeFormat('id-ID', { timeZone: WIB, day: 'numeric', month: 'long', year: 'numeric' })
const TIME_FORMAT = new Intl.DateTimeFormat('id-ID', { timeZone: WIB, hour: '2-digit', minute: '2-digit', hour12: false })

const parse = (iso: string | null | undefined): Date | null => {
  if (!iso) return null
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? null : date
}

/** "2 Oktober 2026"; '-' when missing or unreadable (PRD EC-AS-090: never a made-up time) */
export const formatDateWib = (iso: string | null | undefined): string => {
  const date = parse(iso)
  return date ? DATE_FORMAT.format(date) : '-'
}

/** "09.42 WIB"; '-' when missing or unreadable */
export const formatTimeWib = (iso: string | null | undefined): string => {
  const date = parse(iso)
  return date ? `${TIME_FORMAT.format(date)} WIB` : '-'
}

/** "2 Oktober 2026, 09.42 WIB" */
export const formatDateTimeWib = (iso: string | null | undefined): string => {
  const date = parse(iso)
  return date ? `${DATE_FORMAT.format(date)}, ${TIME_FORMAT.format(date)} WIB` : '-'
}

/** Two letters for the avatar: first letters of the first two words ("SDN Merdeka 01" -> "SM") */
export const initialsOf = (name: string | undefined): string => {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean)
  return words.slice(0, 2).map(w => w[0]!.toUpperCase()).join('') || '-'
}

/** Page numbers to show: at most `size`, a window around `page`, always inside 1..totalPages */
export const pageWindow = (page: number, totalPages: number, size = 5): number[] => {
  if (totalPages < 1) return []
  const count = Math.min(size, totalPages)
  const current = Math.min(Math.max(page, 1), totalPages)
  const start = Math.min(Math.max(current - Math.floor(count / 2), 1), totalPages - count + 1)
  return Array.from({ length: count }, (_, i) => start + i)
}

/** "Menampilkan 1–5 dari 12 sekolah" (en dash, as in the Figma) for the rows actually on screen */
export const rangeText = (page: number, limit: number, shown: number, total: number): string => {
  if (shown === 0) return `Menampilkan 0 dari ${total} sekolah`
  const from = (page - 1) * limit + 1
  return `Menampilkan ${from}–${from + shown - 1} dari ${total} sekolah`
}
