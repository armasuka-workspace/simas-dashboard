/**
 * Admin Sekolah: profile of the admin's own school (PRD FR-09: nama, domisili, email, NPSN), from #25.
 * Domisili = address plus the province name (wilayah.id list); the regency has no name source yet (gap G6).
 */
import { normalizeError } from '~/api/core/errors'
import type { Sekolah } from '~/api/types/school'

export type ProfilStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface ProfilField {
  key: string
  label: string
  value: string
}

const EMPTY = '-'

export const useProfilSekolah = () => {
  const api = useApi()
  const wilayah = useWilayah()

  const school = ref<Sekolah | null>(null)
  const status = ref<ProfilStatus>('idle')
  const error = ref<string | null>(null)

  const domisili = computed(() => {
    const s = school.value
    if (!s) return EMPTY
    const province = s.provinsi_id ? wilayah.nameOf(s.provinsi_id) : null
    return [s.alamat, province].filter(Boolean).join(', ') || EMPTY
  })

  const fields = computed<ProfilField[]>(() => [
    { key: 'nama', label: 'Nama Sekolah', value: school.value?.nama || EMPTY },
    { key: 'domisili', label: 'Domisili', value: domisili.value },
    { key: 'email', label: 'Email Sekolah', value: school.value?.email || EMPTY },
    { key: 'npsn', label: 'NPSN Sekolah', value: school.value?.npsn || EMPTY }
  ])

  const load = async () => {
    status.value = 'loading'
    error.value = null
    void wilayah.load()
    try {
      school.value = await api.school.getMine()
      status.value = 'ready'
    } catch (e) {
      const err = normalizeError(e)
      // 401 already ends the session and goes to the login page (plugins/api.ts)
      error.value = err.kind === 'network' || err.kind === 'timeout'
        ? 'Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.'
        : err.status === 404
          ? 'Data sekolah belum ada. Lengkapi pengajuan data sekolah terlebih dahulu.'
          : 'Gagal memuat profil sekolah. Silakan coba lagi.'
      status.value = 'error'
    }
  }

  return { school, status, error, fields, load }
}
