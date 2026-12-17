<script setup lang="ts">
/**
 * UserTrendCard - "Total Pengguna": period tabs, year, totals and the bar/line chart (Figma "mixed-chart-card").
 * The page decides what it shows (badges, series, periods) and where the points come from (`getTrend`).
 * A badge with an `icon` is drawn as a bordered box with an icon tile (Admin Sekolah); without, a flat cell.
 */
import calendarIcon from '~/assets/icons/calendar.svg'
import chevronDown from '~/assets/icons/chevron-down.svg'
import type { ChartSeries } from '~/components/dashboard/BarLineChart.vue'
import type { TrendPeriod, TrendPoint } from '~/composables/useBeranda'

export interface TrendBadge {
  key: string
  label: string
  value: number
  unit: string
  /** Imported SVG URL */
  icon?: string
}

interface Props {
  badges: readonly TrendBadge[]
  series: readonly ChartSeries[]
  getTrend: (period: TrendPeriod, year: number) => TrendPoint[]
  /** Selectable years, newest first */
  years: readonly number[]
  periods?: ReadonlyArray<{ key: TrendPeriod, label: string }>
}

const props = withDefaults(defineProps<Props>(), { periods: () => TREND_PERIODS })

const period = ref<TrendPeriod>('bulanan')
const year = ref(props.years[0] ?? new Date().getFullYear())

const points = computed(() => props.getTrend(period.value, year.value))
const yearEnabled = computed(() => YEAR_SCOPED_PERIODS.includes(period.value))
const periodLabel = computed(() => props.periods.find(p => p.key === period.value)?.label.toLowerCase() ?? '')
</script>

<template>
  <section class="trend" aria-labelledby="trend-title">
    <div class="trend__head">
      <h2 id="trend-title" class="trend__title">Total Pengguna</h2>

      <div class="trend__actions">
        <div class="tabs" role="group" aria-label="Periode grafik">
          <button
            v-for="p in periods"
            :key="p.key"
            type="button"
            class="tabs__btn"
            :class="{ 'tabs__btn--active': period === p.key }"
            :aria-pressed="period === p.key"
            @click="period = p.key"
          >
            {{ p.label }}
          </button>
        </div>

        <div class="year" :class="{ 'year--disabled': !yearEnabled }">
          <img :src="calendarIcon" alt="" class="year__icon" width="16" height="16" />
          <select
            v-model.number="year"
            class="year__select"
            aria-label="Tahun"
            :disabled="!yearEnabled"
            :title="yearEnabled ? undefined : 'Tahun hanya berlaku untuk tampilan bulanan dan quartal'"
          >
            <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
          </select>
          <img :src="chevronDown" alt="" class="year__chevron" width="12" height="12" />
        </div>
      </div>
    </div>

    <ul class="totals">
      <li v-for="badge in badges" :key="badge.key" class="total" :class="{ 'total--boxed': badge.icon }">
        <p class="total__label">
          {{ badge.label }}
          <span v-if="badge.icon" class="total__icon">
            <img :src="badge.icon" alt="" width="16" height="16" />
          </span>
        </p>
        <p class="total__value">{{ formatNumber(badge.value) }}</p>
        <p class="total__unit">{{ badge.unit }}</p>
      </li>
    </ul>

    <DashboardBarLineChart
      :points="points"
      :series="series"
      line-label="Rata-rata"
      :label="`Grafik total pengguna ${periodLabel}`"
    />
  </section>
</template>

<style scoped>
.trend {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  border: 1px solid var(--panel-border, var(--color-border-card));
  border-radius: var(--radius-xl);
  background: var(--panel-bg, var(--color-bg-card));
  box-shadow: var(--panel-shadow, var(--shadow-panel));
  backdrop-filter: var(--panel-blur, none);
  container-type: inline-size;
}

.trend__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.trend__title {
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  line-height: 1.55;
  color: var(--color-heading);
}

.trend__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}

/* Period tabs (Figma "Tablist") */
.tabs {
  display: flex;
  gap: var(--space-1);
  padding: 5px;
  border: 1px solid var(--color-tablist-border);
  border-radius: var(--radius-xl);
  background: var(--color-tablist-bg);
  box-shadow: var(--shadow-inset);
}

.tabs__btn {
  min-width: 70px;
  padding: var(--space-2) var(--space-3);
  border: none;
  border-radius: var(--radius-lg);
  background: transparent;
  font-family: var(--font-family);
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  line-height: 1.33;
  color: var(--color-muted);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.tabs__btn:hover:not(.tabs__btn--active) {
  color: var(--color-text);
}

.tabs__btn--active {
  background: var(--color-tab-active, var(--color-bg-card));
  box-shadow: var(--shadow-tab);
  color: var(--color-primary);
}

.tabs__btn:focus-visible,
.year__select:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

/* Year select (Figma "year-dropdown"): a native select with the design's icons on top */
.year {
  position: relative;
  display: flex;
  align-items: center;
}

.year__select {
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

.year__icon,
.year__chevron {
  position: absolute;
  pointer-events: none;
}

.year__icon {
  left: var(--space-3);
}

.year__icon,
.year__chevron {
  filter: var(--icon-filter, none);
}

.year__chevron {
  right: var(--space-3);
}

.year--disabled {
  opacity: 0.5;
}

.year--disabled .year__select {
  cursor: not-allowed;
}

/* Totals row (Figma "total-user-summary-row") */
.totals {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: var(--space-3);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border-card);
  list-style: none;
}

/* Flat stat cell: label on top, value and unit below, no box */
.total {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px var(--space-2);
  container-type: inline-size;
}

.total__label {
  /* Full row, with room for a two-line label so the numbers stay aligned across the row */
  flex: 1 0 100%;
  min-height: 32px;
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  line-height: 1.33;
  color: var(--color-text);
}

/* Boxed badge (Figma "badge-*"): border, soft shadow, icon tile at the label's end */
.total--boxed {
  padding: var(--space-4);
  border: 1px solid var(--color-border-card);
  border-radius: var(--radius-lg);
  background: var(--color-bg-card);
  box-shadow: var(--shadow-badge);
}

/* Boxed badges carry their own frame, so the row drops the divider line */
.totals:has(.total--boxed) {
  gap: var(--space-4);
  padding-top: 0;
  border-top: none;
}

/* Unit under the number, as in the design */
.total--boxed {
  flex-direction: column;
  align-items: flex-start;
}

.total--boxed .total__label {
  flex: none;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  min-height: 30px;
}

.total__icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: var(--radius-lg);
  background: var(--color-primary-soft);
}

.total__value {
  font-size: clamp(var(--text-sm), 15cqw, var(--text-2xl));
  font-weight: var(--font-bold);
  line-height: 1.33;
  color: var(--color-heading);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.total__unit {
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  line-height: 1.33;
  color: var(--color-text);
}

/* Wide screens: the panel sits under the map with room to breathe */
@media (min-width: 1200px) {
  /* Labels fit on one line here, so no spare second line */
  .total__label {
    min-height: 0;
  }

  .trend {
    gap: var(--space-5);
    padding: var(--space-6);
  }

  .totals {
    gap: var(--space-4) var(--space-6);
    padding-top: var(--space-5);
  }
}

/* Narrow card (mobile): tabs span the width */
@container (max-width: 560px) {
  /* Title and year share the first row, the tabs span the second */
  .trend__actions {
    display: contents;
  }

  .trend__title {
    order: 1;
  }

  .year {
    order: 2;
    margin-left: auto;
  }

  .tabs {
    order: 3;
    width: 100%;
  }

  .tabs__btn {
    flex: 1;
    min-width: 0;
    padding-inline: var(--space-1);
  }
}
</style>
