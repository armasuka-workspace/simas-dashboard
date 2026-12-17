/**
 * Data for the Super Admin home (Beranda).
 *
 * SAMPLE DATA: the backend contract has no dashboard/statistics endpoint (`GET /api/v1/schools` returns an
 * undocumented `{}`), and the PRD (FR-81) says the numbers must come from the backend. Until then every value
 * below is invented. When an endpoint exists, replace the bodies in this file with calls through `useApi()`;
 * the components only depend on the exported types, so they do not change.
 */

/** What the page shows while the numbers load or when loading failed (see `useBeranda().status`). */
export type BerandaStatus = 'loading' | 'ready' | 'error'

/** Colors a donut slice can take (DonutCard has a class for each) */
export type SliceTone = 'primary' | 'positive' | 'accent' | 'error' | 'muted'
/** Colors a chart series can take (BarLineChart has a class for each) */
export type SeriesTone = 'primary' | 'primary-dark' | 'accent' | 'error' | 'soft'

export interface BerandaStats {
  totalUsers: number
  totalSchools: number
  totalTeachers: number
  totalParents: number
  totalStudents: number
}

/** A school with valid coordinates (PRD FR-82). `users` decides the marker size. */
export interface MapSchool {
  id: string
  name: string
  /** "Kecamatan, Kabupaten/Kota", shown as the badge in the map tooltip */
  area: string
  /** wilayah.id province code, e.g. "32" */
  provinceCode: string
  lat: number
  lng: number
  users: number
  /** Building photo from the backend; the tooltip shows a placeholder when absent */
  photoUrl?: string
}

export interface StatusSlice {
  key: string
  label: string
  value: number
  tone: SliceTone
}

export type TrendPeriod = 'harian' | 'mingguan' | 'bulanan' | 'quartal' | 'tahunan'

export interface TrendPoint {
  label: string
  sekolah: number
  guru: number
  siswa: number
  orangTua: number
  total: number
  /** Drawn as the line over the bars */
  rataRata: number
}

export const TREND_PERIODS: ReadonlyArray<{ key: TrendPeriod, label: string }> = [
  { key: 'harian', label: 'Harian' },
  { key: 'mingguan', label: 'Mingguan' },
  { key: 'bulanan', label: 'Bulanan' },
  { key: 'quartal', label: 'Quartal' },
  { key: 'tahunan', label: 'Tahunan' }
]

/** Daily, weekly and yearly views follow "now", so the year selector only applies to these. */
export const YEAR_SCOPED_PERIODS: readonly TrendPeriod[] = ['bulanan', 'quartal']

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

/** Deterministic 0..1 from a string, so the sample chart does not change on every render. */
export const seededFraction = (seed: string): number => {
  let h = 2166136261
  for (const ch of seed) {
    h ^= ch.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) / 4294967296
}

const SAMPLE_STATS: BerandaStats = {
  totalUsers: 13_245_890,
  totalSchools: 1_245,
  totalTeachers: 3_456_120,
  totalParents: 5_678_340,
  totalStudents: 8_912_560
}

const SAMPLE_SCHOOLS: MapSchool[] = [
  { id: 's-1', name: 'SD Mardi Yuana', area: 'Cicurug, Sukabumi', provinceCode: '32', lat: -6.5971, lng: 106.7942, users: 1840 },
  { id: 's-2', name: 'SMP Harapan Bangsa', area: 'Medan Johor, Medan', provinceCode: '12', lat: 3.5379, lng: 98.6847, users: 2300 },
  { id: 's-3', name: 'SMA Cendekia Nusantara', area: 'Rungkut, Surabaya', provinceCode: '35', lat: -7.334, lng: 112.78, users: 3100 },
  { id: 's-4', name: 'SD Pelita Kasih', area: 'Wanea, Manado', provinceCode: '71', lat: 1.46, lng: 124.83, users: 960 },
  { id: 's-5', name: 'SMK Karya Mandiri', area: 'Balikpapan Selatan, Balikpapan', provinceCode: '64', lat: -1.27, lng: 116.85, users: 2750 },
  { id: 's-6', name: 'SD Tunas Bangsa', area: 'Mariso, Makassar', provinceCode: '73', lat: -5.17, lng: 119.4, users: 1420 },
  { id: 's-7', name: 'SMP Samudra', area: 'Denpasar Barat, Denpasar', provinceCode: '51', lat: -8.65, lng: 115.2, users: 1100 },
  { id: 's-8', name: 'SMA Garuda Jaya', area: 'Jayapura Utara, Jayapura', provinceCode: '91', lat: -2.53, lng: 140.71, users: 640 },
  { id: 's-9', name: 'SD Bina Insani', area: 'Syiah Kuala, Banda Aceh', provinceCode: '11', lat: 5.55, lng: 95.32, users: 880 }
]

const SAMPLE_VERIFICATION: StatusSlice[] = [
  { key: 'verified', label: 'Terverifikasi', value: 1_010, tone: 'primary' },
  { key: 'pending', label: 'Menunggu', value: 150, tone: 'accent' },
  { key: 'rejected', label: 'Ditolak', value: 85, tone: 'error' }
]

const SAMPLE_ACCOUNT_STATUS: StatusSlice[] = [
  { key: 'active', label: 'Aktif', value: 11_900_000, tone: 'primary' },
  { key: 'inactive', label: 'Tidak Aktif', value: 1_100_000, tone: 'muted' },
  { key: 'blocked', label: 'Diblokir', value: 245_890, tone: 'error' }
]

/** Magnitude of one bucket relative to a month, so a day is smaller than a year. */
const SCALE: Record<TrendPeriod, number> = { harian: 0.03, mingguan: 0.2, bulanan: 1, quartal: 3, tahunan: 12 }

const BASE = { sekolah: 60_000, guru: 400_000, siswa: 900_000, orangTua: 600_000 }

function trendLabels(period: TrendPeriod, year: number): string[] {
  switch (period) {
    case 'harian': {
      const weekday = new Intl.DateTimeFormat('id-ID', { weekday: 'short' })
      return Array.from({ length: 7 }, (_, i) => weekday.format(new Date(Date.now() - (6 - i) * 86_400_000)))
    }
    case 'mingguan':
      return Array.from({ length: 8 }, (_, i) => `M${i + 1}`)
    case 'bulanan':
      return MONTHS
    case 'quartal':
      return ['Q1', 'Q2', 'Q3', 'Q4']
    case 'tahunan':
      return Array.from({ length: 5 }, (_, i) => String(year - 4 + i))
  }
}

export const useBeranda = () => {
  const currentYear = new Date().getFullYear()

  /** Selectable years for the monthly and quarterly views, newest first */
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i)

  const getTrend = (period: TrendPeriod, year: number): TrendPoint[] => {
    const seedYear = YEAR_SCOPED_PERIODS.includes(period) ? year : currentYear
    return trendLabels(period, currentYear).map((label, i) => {
      const value = (key: keyof typeof BASE) =>
        Math.round(BASE[key] * SCALE[period] * (0.25 + 0.75 * seededFraction(`${period}|${seedYear}|${i}|${key}`)))
      const sekolah = value('sekolah')
      const guru = value('guru')
      const siswa = value('siswa')
      const orangTua = value('orangTua')
      return {
        label,
        sekolah,
        guru,
        siswa,
        orangTua,
        total: sekolah + guru + siswa + orangTua,
        rataRata: Math.round((sekolah + guru + siswa + orangTua) / 4)
      }
    })
  }

  // The sample data is always ready. A backend-backed version sets 'loading' while fetching, 'error' on failure,
  // and `reload` fetches again. The page does not render loading/error yet: add that together with the endpoint.
  const status = ref<BerandaStatus>('ready')
  const reload = async (): Promise<void> => {
    status.value = 'ready'
  }

  return {
    /** True while every number comes from the sample data above; the page shows a "Data contoh" note. False with the backend. */
    isSample: true,
    status,
    reload,
    currentYear,
    years,
    stats: SAMPLE_STATS,
    schools: SAMPLE_SCHOOLS,
    verification: SAMPLE_VERIFICATION,
    accountStatus: SAMPLE_ACCOUNT_STATUS,
    getTrend
  }
}
