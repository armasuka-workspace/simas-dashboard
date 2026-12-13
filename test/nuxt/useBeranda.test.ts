import { describe, expect, it } from 'vitest'
import { useBeranda } from '~/composables/useBeranda'
import type { TrendPeriod } from '~/composables/useBeranda'

/** These guard the rules the PRD sets for the dashboard numbers (FR-88, FR-89), also for the sample data. */
describe('useBeranda sample data', () => {
  const beranda = useBeranda()
  const sum = (items: Array<{ value: number }>) => items.reduce((total, item) => total + item.value, 0)

  it('verification slices add up to the number of schools', () => {
    expect(sum(beranda.verification)).toBe(beranda.stats.totalSchools)
  })

  it('account status slices add up to the number of users', () => {
    expect(sum(beranda.accountStatus)).toBe(beranda.stats.totalUsers)
  })

  it('every map school has coordinates inside Indonesia and a province code', () => {
    for (const school of beranda.schools) {
      expect(school.lat).toBeGreaterThan(-12)
      expect(school.lat).toBeLessThan(7)
      expect(school.lng).toBeGreaterThan(94)
      expect(school.lng).toBeLessThan(142)
      expect(school.provinceCode).toMatch(/^\d{2}$/)
    }
  })

  it.each<[TrendPeriod, number]>([
    ['harian', 7],
    ['mingguan', 8],
    ['bulanan', 12],
    ['quartal', 4],
    ['tahunan', 5]
  ])('%s trend has %d buckets', (period, count) => {
    expect(beranda.getTrend(period, beranda.currentYear)).toHaveLength(count)
  })

  it('trend is stable between calls and total is the sum of the four roles', () => {
    const first = beranda.getTrend('bulanan', 2025)
    expect(beranda.getTrend('bulanan', 2025)).toEqual(first)
    expect(beranda.getTrend('bulanan', 2024)).not.toEqual(first)
    for (const p of first) expect(p.total).toBe(p.sekolah + p.guru + p.siswa + p.orangTua)
  })

  it('the year only matters for monthly and quarterly views', () => {
    expect(beranda.getTrend('tahunan', 2020)).toEqual(beranda.getTrend('tahunan', 2025))
    expect(beranda.getTrend('quartal', 2020)).not.toEqual(beranda.getTrend('quartal', 2025))
  })

  it('says it is sample data and starts ready (the page renders loading and error when the backend sets them)', async () => {
    const fresh = useBeranda()
    expect(fresh.isSample).toBe(true)
    expect(fresh.status.value).toBe('ready')
    fresh.status.value = 'error'
    await fresh.reload()
    expect(fresh.status.value).toBe('ready')
  })
})
