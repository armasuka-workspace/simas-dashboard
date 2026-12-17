<script setup lang="ts">
/**
 * Super Admin - Beranda
 * KPIs, school map, status breakdowns and user trend (Figma "Dashboard Admin SIMAS / Open Sidebar").
 * Ordinary page flow, so the page scrolls everywhere: a teal KPI band, the map at full content width with the two
 * status donuts as glass chips over its corner (tiles under it when narrow), then "Total Pengguna" below.
 */
import type { ChartSeries } from '~/components/dashboard/BarLineChart.vue'

definePageMeta({ layout: 'dashboard', title: 'Beranda' })

useHead({ title: 'Beranda' })

const { stats, schools, verification, accountStatus, isSample, years, getTrend } = useBeranda()

const TREND_SERIES: readonly ChartSeries[] = [
  { key: 'sekolah', label: 'Sekolah', tone: 'primary' },
  { key: 'guru', label: 'Guru', tone: 'primary-dark' },
  { key: 'siswa', label: 'Siswa', tone: 'error' },
  { key: 'orangTua', label: 'Orang Tua', tone: 'accent' },
  { key: 'total', label: 'Total Pengguna', tone: 'soft' }
]

const trendBadges = [
  { key: 'users', label: 'Total Pengguna', value: stats.totalUsers, unit: 'Akun' },
  { key: 'schools', label: 'Total Sekolah', value: stats.totalSchools, unit: 'Akun' },
  { key: 'teachers', label: 'Total Guru', value: stats.totalTeachers, unit: 'Akun' },
  { key: 'parents', label: 'Total Orang Tua/Wali', value: stats.totalParents, unit: 'Akun' },
  { key: 'students', label: 'Total Siswa/Murid', value: stats.totalStudents, unit: 'Siswa' }
]

const kpis = [
  { key: 'users', label: 'Total Semua Pengguna', value: stats.totalUsers },
  { key: 'schools', label: 'Total Sekolah', value: stats.totalSchools },
  { key: 'teachers', label: 'Total Guru', value: stats.totalTeachers },
  { key: 'parents', label: 'Total Orang Tua/Wali', value: stats.totalParents }
]
</script>

<template>
  <div class="home">
    <div class="home__grid">
      <UiSampleNote v-if="isSample" />
      <ul class="home__band">
        <li v-for="kpi in kpis" :key="kpi.key" class="home__band-cell">
          <DashboardStatCard :label="kpi.label" :value="kpi.value" unit="Akun" />
        </li>
      </ul>

      <DashboardSchoolMap class="home__map" :schools="schools">
        <template #overlay>
          <DashboardDonutCard title="Status Verifikasi Sekolah" :slices="verification" />
          <DashboardDonutCard title="Status Akun Pengguna" :slices="accountStatus" />
        </template>
      </DashboardSchoolMap>

      <DashboardUserTrendCard :badges="trendBadges" :series="TREND_SERIES" :get-trend="getTrend" :years="years" />
    </div>
  </div>
</template>

<style scoped>
.home__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

/* KPI band: one branded surface, four figures split by 1px dividers. 2x2 until the page area is wide enough. */
.home__band {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  overflow: hidden;
  border: 1px solid var(--accent-surface-border);
  border-radius: var(--radius-xl);
  background: var(--accent-surface);
  box-shadow: var(--shadow-panel);
  list-style: none;
}

.home__band-cell {
  display: grid;
  border-left: 1px solid color-mix(in srgb, var(--accent-surface-text) 18%, transparent);
  border-top: 1px solid color-mix(in srgb, var(--accent-surface-text) 18%, transparent);
}

.home__band-cell:nth-child(odd) {
  border-left: none;
}

.home__band-cell:nth-child(-n + 2) {
  border-top: none;
}

/* Layout follows the width of the page area (it changes with the sidebar), not the viewport */
.home {
  container-type: inline-size;
}

@container (min-width: 860px) {
  .home__band {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .home__band-cell:nth-child(odd) {
    border-left: 1px solid color-mix(in srgb, var(--accent-surface-text) 18%, transparent);
  }

  .home__band-cell:first-child {
    border-left: none;
  }

  .home__band-cell:nth-child(-n + 2) {
    border-top: none;
  }
}

@container (min-width: 1000px) {
  .home__grid {
    gap: var(--space-5);
  }
}
</style>
