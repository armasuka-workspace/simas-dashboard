/**
 * Data for the Admin Sekolah home (Beranda), Figma "Dashboard Admin Sekolah".
 *
 * SAMPLE DATA: the backend contract has no statistics, attendance (presensi) or class endpoint for the school
 * admin yet. Every number below is invented and deterministic (the same date / class always gives the same
 * numbers). When endpoints exist, replace the bodies here with calls through `useApi()`; the page only depends on
 * the exported shapes.
 */
import type { StatusSlice, TrendPeriod, TrendPoint } from './useBeranda'

export interface SekolahStats {
  totalStudents: number
  totalClasses: number
  totalTeachers: number
  totalParents: number
}

const SAMPLE_STATS: SekolahStats = {
  totalStudents: 1_245_890,
  totalClasses: 1_245,
  totalTeachers: 3_456_120,
  totalParents: 678_340
}

const SAMPLE_CLASSES = ['Kelas 1A', 'Kelas 1B', 'Kelas 2A', 'Kelas 2B', 'Kelas 3A', 'Kelas 3B']

/** A share between `min` and `max` of `total`, fixed per seed */
const part = (total: number, seed: string, min: number, max: number) =>
  Math.round(total * (min + (max - min) * seededFraction(seed)))

export const useBerandaSekolah = () => {
  const { years, getTrend: getSuperAdminTrend } = useBeranda()

  /** Daily student attendance for a date (`YYYY-MM-DD`) */
  const getStudentPresence = (date: string): StatusSlice[] => {
    const total = SAMPLE_STATS.totalStudents
    const late = part(total, `late|${date}`, 0.15, 0.25)
    const absent = part(total, `absent|${date}`, 0.03, 0.07)
    return [
      { key: 'hadir', label: 'Hadir', value: total - late - absent, tone: 'positive' },
      { key: 'terlambat', label: 'Terlambat', value: late, tone: 'accent' },
      { key: 'tidak-hadir', label: 'Tidak Hadir', value: absent, tone: 'error' }
    ]
  }

  /** Today's attendance of one class */
  const getClassPresence = (kelas: string): StatusSlice[] => {
    const total = 32
    const sakit = part(total, `sakit|${kelas}`, 0.08, 0.16)
    const izin = part(total, `izin|${kelas}`, 0.04, 0.12)
    const alpa = part(total, `alpa|${kelas}`, 0.02, 0.08)
    return [
      { key: 'hadir', label: 'Hadir', value: total - sakit - izin - alpa, tone: 'positive' },
      { key: 'sakit', label: 'Sakit', value: sakit, tone: 'accent' },
      { key: 'izin', label: 'Izin', value: izin, tone: 'primary' },
      { key: 'alpa', label: 'Alpa', value: alpa, tone: 'error' }
    ]
  }

  /** Same sample curve as the Super Admin chart; the average covers only the three series shown here */
  const getTrend = (period: TrendPeriod, year: number): TrendPoint[] =>
    getSuperAdminTrend(period, year).map(p => ({ ...p, rataRata: Math.round((p.siswa + p.guru + p.orangTua) / 3) }))

  return {
    /** True while every number comes from the sample data above; the page shows a "Data contoh" note */
    isSample: true,
    stats: SAMPLE_STATS,
    classes: SAMPLE_CLASSES,
    years,
    getStudentPresence,
    getClassPresence,
    getTrend
  }
}
