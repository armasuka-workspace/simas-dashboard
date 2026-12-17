/**
 * Proses Pendaftaran (PRD 3.4, FR-AS-20..29, FR-07): one school's submission, its status history,
 * its legal documents and the Super Admin's decision.
 *
 * - #6 detail (school + state_logs), #7 presigned document URLs (asked per click: they last 15 minutes),
 *   #9 decision, region names from #30/#31.
 * - A decision is only possible while the school is `menunggu_verifikasi` (the backend's rule) and needs a note
 *   for every outcome: the PRD only requires it for Tolak/Perlu Revisi (FR-AS-26), but #9 requires `catatan`.
 * - "Terima" needs all four documents and a complete identity with a valid NPSN (FR-AS-25, EC-AS-050/051/068).
 * - One decision at a time (FR-AS-27); a 409 means someone else changed it first (FR-AS-29).
 * - Tahap/progres (the 5-step timeline) is NOT shown: the backend has no data for it yet.
 */
import { normalizeError } from '~/api/core/errors'
import type { ApiError } from '~/api/core/errors'
import type { Sekolah, SchoolStateLog, VerifyDecision } from '~/api/types/school'
import type { LegalDocumentKey } from '~/utils/sekolah'

export type DetailStatus = 'loading' | 'ready' | 'not_found' | 'error'

export const DECISION_LABELS: Readonly<Record<VerifyDecision, string>> = {
  approved: 'Terima',
  needs_revision: 'Perlu Revisi',
  rejected: 'Tolak'
}

const OFFLINE = 'Koneksi internet terputus. Periksa koneksi Anda dan coba lagi.'
const isOffline = (e: ApiError) => e.kind === 'network' || e.kind === 'timeout'

/** EC-AS-070 / EC-AS-071 (the PRD words them for Tolak; Perlu Revisi is "Tolak" in the mockup, PRD 6.1) */
const NOTE_REQUIRED: Readonly<Record<VerifyDecision, [empty: string, blank: string]>> = {
  approved: ['Catatan wajib diisi.', 'Masukkan catatan yang valid.'],
  needs_revision: ['Alasan revisi wajib diisi.', 'Masukkan alasan revisi yang valid.'],
  rejected: ['Alasan penolakan wajib diisi.', 'Masukkan alasan penolakan yang valid.']
}

const FAILED_DECISION: Readonly<Record<VerifyDecision, string>> = {
  approved: 'Gagal menyetujui pengajuan sekolah. Silakan coba lagi.',
  needs_revision: 'Gagal menyimpan permintaan revisi. Silakan coba lagi.',
  rejected: 'Gagal menolak pengajuan sekolah. Silakan coba lagi.'
}

/** PRD 10.2.4 messages for a failed #9 */
const decisionError = (e: ApiError, decision: VerifyDecision): string => {
  // The request may have reached the server: never retry by itself (EC-AS-081)
  if (isOffline(e)) return 'Status verifikasi belum dapat dikonfirmasi. Silakan muat ulang data.'
  if (e.status === 409) return 'Pengajuan telah diperbarui oleh Admin lain. Silakan muat ulang halaman.'
  if (e.status === 403) return 'Anda tidak memiliki akses untuk memverifikasi sekolah ini.'
  if (e.status === 503) return 'Layanan sedang tidak tersedia. Silakan coba kembali nanti.'
  if (e.status === 400 && e.serverMessage) return e.serverMessage
  return FAILED_DECISION[decision]
}

export const useVerifikasiSekolah = (schoolId: () => string) => {
  const api = useApi()

  const school = ref<Sekolah | null>(null)
  const logs = ref<SchoolStateLog[]>([])
  const status = ref<DetailStatus>('loading')
  const loadError = ref<string | null>(null)

  // ---------- Detail ----------
  const provinceName = ref<string | null>(null)
  const regencyName = ref<string | null>(null)

  /** Names for the school's codes. Best effort: a failure only leaves the names out. */
  const loadRegionNames = async (s: Sekolah) => {
    provinceName.value = null
    regencyName.value = null
    const [provinces, regencies] = await Promise.allSettled([
      api.region.listProvinces(),
      s.provinsi_id ? api.region.listRegencies(s.provinsi_id) : Promise.resolve(null)
    ])
    if (provinces.status === 'fulfilled') {
      provinceName.value = provinces.value?.data?.find(r => r.code === s.provinsi_id)?.name ?? null
    }
    if (regencies.status === 'fulfilled' && regencies.value) {
      regencyName.value = regencies.value.data?.find(r => r.code === s.kabupaten_kota_id)?.name ?? null
    }
  }

  const location = computed(() => [regencyName.value, provinceName.value].filter(Boolean).join(', ') || '-')

  let latest = 0
  const load = async () => {
    const id = ++latest
    status.value = 'loading'
    loadError.value = null
    try {
      const res = await api.school.get(schoolId())
      if (id !== latest) return
      if (!res?.sekolah?.id) throw new Error('Detail sekolah tanpa data sekolah')
      school.value = res.sekolah
      logs.value = Array.isArray(res.state_logs) ? res.state_logs : []
      status.value = 'ready'
      void loadRegionNames(res.sekolah)
    } catch (e) {
      if (id !== latest) return
      const err = normalizeError(e)
      // A 401 has already ended the session and gone to the login page (plugins/api.ts)
      if (err.status === 404) {
        // Drop what an earlier load showed, so the page shows "not found" instead of a stale school
        school.value = null
        logs.value = []
        status.value = 'not_found'
        loadError.value = 'Data pendaftaran sekolah tidak ditemukan.'
      } else {
        status.value = 'error'
        loadError.value = isOffline(err) ? OFFLINE : 'Gagal memuat detail pendaftaran sekolah.'
      }
    }
  }

  const missing = computed(() => missingDocuments(school.value))
  const identityIssues = computed(() => identityProblems(school.value))
  const submitted = computed(() => submittedAt(logs.value))
  const canDecide = computed(() => school.value?.status === 'menunggu_verifikasi')

  // ---------- Documents ----------
  const docError = ref<string | null>(null)
  const openingDoc = ref<LegalDocumentKey | null>(null)

  /**
   * Opens one document in a new tab. The tab is opened synchronously (inside the click), so popup
   * blockers allow it, and then pointed at a fresh presigned URL. The page itself is never replaced.
   */
  const openDocument = async (key: LegalDocumentKey) => {
    if (openingDoc.value) return
    docError.value = null
    openingDoc.value = key
    const tab = window.open('', '_blank')
    try {
      const urls = await api.school.getLegalDocuments(schoolId())
      const url = urls?.[key]
      if (!url) {
        tab?.close()
        docError.value = 'Dokumen tidak ditemukan.'
        return
      }
      if (tab) {
        tab.opener = null
        tab.location.href = url
      } else {
        docError.value = 'Tab baru diblokir browser. Izinkan pop-up untuk situs ini, lalu coba lagi.'
      }
    } catch (e) {
      tab?.close()
      const err = normalizeError(e)
      docError.value = isOffline(err)
        ? OFFLINE
        : err.status === 403
          ? 'Anda tidak memiliki akses untuk melihat dokumen ini.'
          : 'Gagal menampilkan dokumen. Silakan coba lagi.'
    } finally {
      openingDoc.value = null
    }
  }

  // ---------- Decision ----------
  const note = ref('')
  const noteError = ref<string | null>(null)
  const submitting = ref(false)
  const decisionErrorText = ref<string | null>(null)
  const decisionDone = ref<string | null>(null)
  /** Set after a 409: the page must be reloaded before any other decision */
  const stale = ref(false)

  /** Checks a decision before the confirmation dialog. Returns the reason it cannot be made, or null. */
  const checkDecision = (decision: VerifyDecision): string | null => {
    noteError.value = null
    decisionErrorText.value = null
    if (!canDecide.value) {
      const decided = school.value?.status === 'approved' || school.value?.status === 'rejected'
      return decided ? 'Pengajuan sekolah ini sudah diverifikasi.' : 'Pengajuan sekolah ini tidak sedang menunggu verifikasi.'
    }
    if (stale.value) return 'Data pengajuan telah diperbarui. Silakan muat ulang halaman.'
    if (!note.value.trim()) {
      const [empty, blank] = NOTE_REQUIRED[decision]
      noteError.value = note.value.length ? blank : empty
      return noteError.value
    }
    if (decision === 'approved' && missing.value.length) {
      return 'Pengajuan tidak dapat disetujui karena berkas belum lengkap.'
    }
    if (decision === 'approved' && identityIssues.value.length) return identityIssues.value[0]!
    return null
  }

  /** Sends the decision (after the user confirmed). True when the backend saved it. */
  const decide = async (decision: VerifyDecision): Promise<boolean> => {
    if (submitting.value) return false
    const reason = checkDecision(decision)
    if (reason) {
      if (!noteError.value) decisionErrorText.value = reason
      return false
    }
    submitting.value = true
    decisionDone.value = null
    try {
      const updated = await api.school.verify(schoolId(), { status_baru: decision, catatan: note.value.trim() })
      if (updated?.id) school.value = { ...school.value, ...updated }
      note.value = ''
      // EC-AS-078: saved; the fresh status is fetched without repeating the decision
      decisionDone.value = 'Keputusan tersimpan. Data sedang diperbarui.'
      void load().then(() => {
        if (status.value === 'ready') decisionDone.value = `Keputusan tersimpan: ${schoolStatusMeta(decision).label}.`
      })
      return true
    } catch (e) {
      const err = normalizeError(e)
      if (err.status === 409) stale.value = true
      decisionErrorText.value = decisionError(err, decision)
      return false
    } finally {
      submitting.value = false
    }
  }

  const reload = async () => {
    stale.value = false
    decisionErrorText.value = null
    await load()
  }

  return {
    school,
    logs,
    status,
    loadError,
    location,
    missing,
    identityIssues,
    submitted,
    canDecide,
    load,
    reload,
    docError,
    openingDoc,
    openDocument,
    note,
    noteError,
    submitting,
    decisionError: decisionErrorText,
    decisionDone,
    stale,
    checkDecision,
    decide
  }
}
