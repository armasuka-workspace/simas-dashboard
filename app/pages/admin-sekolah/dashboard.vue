<script setup lang="ts">
/**
 * Admin Sekolah - Beranda (Figma "Dashboard Admin Sekolah", open and collapsed sidebar).
 * Four KPI cards, daily attendance of students (by date) and of one class, then "Total Pengguna".
 * Every number is SAMPLE DATA (see useBerandaSekolah).
 */
import bookUser from '~/assets/icons/book-user.svg'
import bookUserSm from '~/assets/icons/book-user-sm.svg'
import calendarIcon from '~/assets/icons/calendar.svg'
import chevronDown from '~/assets/icons/chevron-down.svg'
import family from '~/assets/icons/family.svg'
import familySm from '~/assets/icons/family-sm.svg'
import graduationCap from '~/assets/icons/graduation-cap.svg'
import graduationCapSm from '~/assets/icons/graduation-cap-sm.svg'
import suitcase from '~/assets/icons/suitcase.svg'
import suitcaseSm from '~/assets/icons/suitcase-sm.svg'
import type { ChartSeries } from '~/components/dashboard/BarLineChart.vue'
import type { TrendBadge } from '~/components/dashboard/UserTrendCard.vue'

definePageMeta({ layout: 'dashboard', title: 'Beranda' })

useHead({ title: 'Beranda' })

const { stats, classes, years, isSample, getStudentPresence, getClassPresence, getTrend } = useBerandaSekolah()

const kpis = [
  { key: 'students', label: 'Total Siswa', value: stats.totalStudents, unit: 'Siswa', icon: graduationCap },
  { key: 'classes', label: 'Total Kelas', value: stats.totalClasses, unit: 'Kelas', icon: suitcase },
  { key: 'teachers', label: 'Total Guru', value: stats.totalTeachers, unit: 'Akun', icon: bookUser },
  { key: 'parents', label: 'Total Orang Tua/Wali', value: stats.totalParents, unit: 'Akun', icon: family }
]

/** Local date as YYYY-MM-DD (what <input type="date"> uses) */
const today = (() => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})()

const date = ref(today)
const kelas = ref(classes[0] ?? '')

const studentPresence = computed(() => getStudentPresence(date.value || today))
const classPresence = computed(() => getClassPresence(kelas.value))

// Figma "mixed-chart-card" of this screen: no daily tab, three series and the average line
const TREND_PERIODS_SEKOLAH = TREND_PERIODS.filter(p => p.key !== 'harian')

const TREND_SERIES: readonly ChartSeries[] = [
  { key: 'siswa', label: 'Siswa', tone: 'primary' },
  { key: 'guru', label: 'Guru', tone: 'error' },
  { key: 'orangTua', label: 'Orang Tua', tone: 'accent' }
]

const trendBadges: TrendBadge[] = [
  { key: 'students', label: 'Total Siswa/Murid', value: stats.totalStudents, unit: 'Siswa', icon: graduationCapSm },
  { key: 'teachers', label: 'Total Guru', value: stats.totalTeachers, unit: 'Akun', icon: bookUserSm },
  { key: 'parents', label: 'Total Orang Tua/Wali', value: stats.totalParents, unit: 'Akun', icon: familySm }
]
</script>

<template>
  <div class="home">
    <UiSampleNote v-if="isSample" />

    <ul class="home__kpis">
      <li v-for="kpi in kpis" :key="kpi.key" class="home__kpi">
        <DashboardStatCard :label="kpi.label" :value="kpi.value" :unit="kpi.unit" :icon="kpi.icon" />
      </li>
    </ul>

    <div class="home__presence">
      <DashboardDonutCard variant="card" title="Statistik Presensi Harian Siswa" :slices="studentPresence">
        <template #actions>
          <label class="picker">
            <img :src="calendarIcon" alt="" class="picker__icon" width="16" height="16" />
            <input v-model="date" type="date" class="picker__field picker__field--date" :max="today" aria-label="Tanggal presensi" />
            <img :src="chevronDown" alt="" class="picker__chevron" width="12" height="12" />
          </label>
        </template>
      </DashboardDonutCard>

      <DashboardDonutCard variant="card" title="Statistik Presensi Harian Kelas" :slices="classPresence">
        <template #actions>
          <label class="picker">
            <img :src="suitcaseSm" alt="" class="picker__icon" width="16" height="16" />
            <select v-model="kelas" class="picker__field" aria-label="Kelas">
              <option v-for="k in classes" :key="k" :value="k">{{ k }}</option>
            </select>
            <img :src="chevronDown" alt="" class="picker__chevron" width="12" height="12" />
          </label>
        </template>
      </DashboardDonutCard>
    </div>

    <DashboardUserTrendCard
      :badges="trendBadges"
      :series="TREND_SERIES"
      :periods="TREND_PERIODS_SEKOLAH"
      :get-trend="getTrend"
      :years="years"
    />
  </div>
</template>

<style scoped>
.home {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
  container-type: inline-size;
}

/* KPI cards (Figma "card statistik"): one white card each, 2x2 until the page area is wide enough */
.home__kpis {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
  list-style: none;
}

.home__kpi {
  display: grid;
  border: 1px solid var(--color-border-card);
  border-radius: var(--radius-2xl);
  background: var(--color-bg-card);
  /* StatCard takes its text color from the surface it sits on */
  --accent-surface-text: var(--color-heading);
}

.home__kpi :deep(.stat-card) {
  min-height: 150px;
  padding: var(--space-5);
}

/* Figma: the unit sits under the number */
.home__kpi :deep(.stat-card__body) {
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-1);
}

.home__kpi :deep(.stat-card__label),
.home__kpi :deep(.stat-card__unit) {
  color: var(--color-text);
}

.home__presence {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

/* Date / class picker (Figma "year-dropdown"): a native control with the design's icons on top */
.picker {
  position: relative;
  display: flex;
  align-items: center;
}

.picker__field {
  height: 40px;
  padding: 0 var(--space-8) 0 36px;
  border: 1px solid var(--color-border-card);
  border-radius: var(--radius-xl);
  background: var(--color-bg-card);
  appearance: none;
  font-family: var(--font-family);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  color: var(--color-text);
  cursor: pointer;
}

.picker__field:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

/* Fixed width so the picker stays on the title's row (the native date field is wider by default) */
.picker__field--date {
  width: 148px;
}

/* The native calendar button covers the whole field (so a click anywhere opens it) but stays invisible */
.picker__field--date::-webkit-calendar-picker-indicator {
  position: absolute;
  inset: 0;
  width: auto;
  height: auto;
  opacity: 0;
  cursor: pointer;
}

.picker__icon,
.picker__chevron {
  position: absolute;
  pointer-events: none;
}

.picker__icon {
  left: var(--space-3);
}

.picker__chevron {
  right: var(--space-3);
}

@container (min-width: 860px) {
  .home__kpis {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .home__presence {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
