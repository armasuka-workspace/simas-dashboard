<script setup lang="ts">
/**
 * BarLineChart - the "Total Pengguna" series as a soft area, the other series as grouped bars, and the average as a
 * dashed line over them (Figma "plot-area" + "legend"). Drawn in SVG; the width follows the container, so text and
 * dots are never stretched. Pointing at a period shows a card with every value of it.
 */
import type { SeriesTone, TrendPoint } from '~/composables/useBeranda'

export interface ChartSeries {
  key: 'sekolah' | 'guru' | 'siswa' | 'orangTua' | 'total'
  label: string
  tone: SeriesTone
}

interface Props {
  points: readonly TrendPoint[]
  series: readonly ChartSeries[]
  lineLabel: string
  /** Accessible name of the chart */
  label: string
}

const props = defineProps<Props>()

const PAD = { top: 24, right: 12, bottom: 44, left: 48 }
/** This series is drawn as the area behind the bars */
const AREA_KEY: ChartSeries['key'] = 'total'
const TOOLTIP_WIDTH = 200
/** Unique per chart, so two charts on one page never share (and mix up) the gradient */
const fillId = `chart-area-fill-${useId()}`

const wrapEl = ref<HTMLElement | null>(null)
const width = ref(0)
/** Taller when the chart has room (a wide panel), compact in a narrow one */
const HEIGHT = computed(() => (width.value >= 640 ? 300 : 220))
const INNER_H = computed(() => HEIGHT.value - PAD.top - PAD.bottom)
const BASELINE = computed(() => PAD.top + INNER_H.value)
let observer: ResizeObserver | null = null

/** The bars grow in once when the chart first appears; changing the period afterwards does not replay it */
const entering = ref(true)
let enterTimer: ReturnType<typeof setTimeout> | undefined

onMounted(() => {
  if (!wrapEl.value) return
  width.value = wrapEl.value.clientWidth
  observer = new ResizeObserver(([entry]) => { width.value = Math.round(entry?.contentRect.width ?? 0) })
  observer.observe(wrapEl.value)
  enterTimer = setTimeout(() => { entering.value = false }, 2200)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  clearTimeout(enterTimer)
})

const barSeries = computed(() => props.series.filter(s => s.key !== AREA_KEY))
const areaSeries = computed(() => props.series.find(s => s.key === AREA_KEY))

const ticks = computed(() =>
  niceTicks(Math.max(0, ...props.points.flatMap(p => [p.rataRata, ...props.series.map(s => p[s.key])])))
)
const axisMax = computed(() => ticks.value[ticks.value.length - 1] ?? 1)

const innerWidth = computed(() => Math.max(width.value - PAD.left - PAD.right, 0))
const groupWidth = computed(() => innerWidth.value / Math.max(props.points.length, 1))

const yOf = (value: number) => PAD.top + INNER_H.value - (value / axisMax.value) * INNER_H.value
/** Narrow columns show every other period label so the labels never touch */
const labelStep = computed(() => (groupWidth.value < 36 ? 2 : 1))
const centerOf = (index: number) => PAD.left + groupWidth.value * (index + 0.5)

const barWidth = computed(() => Math.min(Math.max(groupWidth.value * 0.16, 4), 10))
const barGap = computed(() => barWidth.value * 0.5)

const groups = computed(() => {
  const count = barSeries.value.length
  const bar = barWidth.value
  const used = count * bar + (count - 1) * barGap.value
  return props.points.map((point, index) => {
    const start = centerOf(index) - used / 2
    return {
      point,
      index,
      hitX: PAD.left + groupWidth.value * index,
      bars: barSeries.value.map((s, i) => {
        const value = point[s.key]
        const top = yOf(value)
        return { key: s.key, tone: s.tone, x: start + i * (bar + barGap.value), y: top, height: Math.max(BASELINE.value - top, 0) }
      })
    }
  })
})

const pathOf = (values: number[]) => values.map((v, i) => `${i === 0 ? 'M' : 'L'}${centerOf(i).toFixed(1)} ${yOf(v).toFixed(1)}`).join(' ')

const areaLine = computed(() => pathOf(props.points.map(p => p.total)))
const areaFill = computed(() => {
  if (props.points.length === 0) return ''
  const last = props.points.length - 1
  return `${areaLine.value} L${centerOf(last).toFixed(1)} ${BASELINE.value} L${centerOf(0).toFixed(1)} ${BASELINE.value} Z`
})
const linePath = computed(() => pathOf(props.points.map(p => p.rataRata)))

// ---------- hover card ----------

const hoverIndex = ref<number | null>(null)
const hovered = computed(() => (hoverIndex.value === null ? null : props.points[hoverIndex.value] ?? null))

const tooltipLeft = computed(() => {
  if (hoverIndex.value === null) return 0
  const half = TOOLTIP_WIDTH / 2
  return Math.min(Math.max(centerOf(hoverIndex.value), half + 4), width.value - half - 4)
})

const toneClass = (tone: SeriesTone) => `chart__bar--${tone}`
</script>

<template>
  <div class="chart" :class="{ 'chart--enter': entering }">
    <div ref="wrapEl" class="chart__plot" @pointerleave="hoverIndex = null">
      <svg
        v-if="width > 0"
        class="chart__svg"
        :width="width"
        :height="HEIGHT"
        :viewBox="`0 0 ${width} ${HEIGHT}`"
        role="img"
        :aria-label="label"
      >
        <defs>
          <linearGradient :id="fillId" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" class="chart__stop chart__stop--top" />
            <stop offset="100%" class="chart__stop chart__stop--bottom" />
          </linearGradient>
        </defs>

        <g v-for="tick in ticks" :key="tick">
          <line class="chart__grid" :x1="PAD.left" :x2="width - PAD.right" :y1="yOf(tick)" :y2="yOf(tick)" />
          <text class="chart__axis" x="8" :y="yOf(tick)" dominant-baseline="middle">{{ formatCompact(tick) }}</text>
        </g>

        <g v-if="areaSeries" class="chart__area">
          <path class="chart__area-fill" :d="areaFill" :fill="`url(#${fillId})`" />
          <path class="chart__area-line" :d="areaLine" />
        </g>

        <g v-for="group in groups" :key="group.point.label">
          <rect
            class="chart__hit"
            :class="{ 'chart__hit--active': hoverIndex === group.index }"
            :x="group.hitX"
            :y="PAD.top"
            :width="groupWidth"
            :height="INNER_H"
            @pointerenter="hoverIndex = group.index"
            @pointerdown="hoverIndex = group.index"
          />
          <rect
            v-for="(bar, i) in group.bars"
            :key="bar.key"
            class="chart__bar"
            :class="toneClass(bar.tone)"
            :style="{ '--i': group.index, '--j': i }"
            :x="bar.x"
            :y="bar.y"
            :width="barWidth"
            :height="bar.height"
            :rx="Math.min(3, barWidth / 2)"
          />
          <text v-if="group.index % labelStep === 0" class="chart__axis" :x="centerOf(group.index)" :y="HEIGHT - 8" text-anchor="middle">
            {{ group.point.label }}
          </text>
        </g>

        <path class="chart__line" :d="linePath" />
        <circle
          v-for="(point, i) in points"
          :key="point.label"
          class="chart__dot"
          :cx="centerOf(i)"
          :cy="yOf(point.rataRata)"
          r="3"
        />
      </svg>

      <div
        v-if="hovered"
        class="chart__tip"
        :style="{ left: `${tooltipLeft}px`, width: `${TOOLTIP_WIDTH}px` }"
        aria-hidden="true"
      >
        <p class="chart__tip-title">{{ hovered.label }}</p>
        <ul class="chart__tip-list">
          <li v-for="s in series" :key="s.key" class="chart__tip-row">
            <span class="chart__tip-swatch" :class="s.key === AREA_KEY ? 'chart__tip-swatch--area' : toneClass(s.tone)"></span>
            <span class="chart__tip-name">{{ s.label }}</span>
            <span class="chart__tip-value">{{ formatNumber(hovered[s.key]) }}</span>
          </li>
          <li class="chart__tip-row">
            <span class="chart__tip-swatch chart__tip-swatch--line"></span>
            <span class="chart__tip-name">{{ lineLabel }}</span>
            <span class="chart__tip-value">{{ formatNumber(hovered.rataRata) }}</span>
          </li>
        </ul>
      </div>

      <table class="sr-only">
        <caption>{{ label }}</caption>
        <thead>
          <tr>
            <th scope="col">Periode</th>
            <th v-for="s in series" :key="s.key" scope="col">{{ s.label }}</th>
            <th scope="col">{{ lineLabel }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="point in points" :key="point.label">
            <th scope="row">{{ point.label }}</th>
            <td v-for="s in series" :key="s.key">{{ formatNumber(point[s.key]) }}</td>
            <td>{{ formatNumber(point.rataRata) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul class="legend" aria-label="Keterangan grafik">
      <li v-for="s in series" :key="s.key" class="legend__item">
        <span class="legend__swatch" :class="[toneClass(s.tone), { 'legend__swatch--area': s.key === AREA_KEY }]"></span>
        {{ s.label }}
      </li>
      <li class="legend__item">
        <span class="legend__line"></span>
        {{ lineLabel }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.chart {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.chart__plot {
  position: relative;
  min-height: 220px;
  overflow: hidden;
}

.chart__svg {
  display: block;
}

.chart__grid {
  stroke: var(--color-grid);
  stroke-width: 1;
}

.chart__axis {
  fill: var(--color-text);
  font-family: var(--font-family);
  font-size: var(--text-xs);
}

.chart__hit {
  fill: transparent;
  transition: fill 0.12s ease;
}

.chart__hit--active {
  fill: var(--color-primary-soft);
}

/* Total Pengguna: a soft area with a thin line, behind the bars */
.chart__stop {
  stop-color: var(--color-muted);
}

.chart__stop--top {
  stop-opacity: 0.3;
}

.chart__stop--bottom {
  stop-opacity: 0.02;
}


.chart__area-line {
  fill: none;
  stroke: var(--color-muted);
  stroke-opacity: 0.7;
  stroke-width: 2;
  stroke-linejoin: round;
}

.chart__bar--primary {
  fill: var(--color-primary);
  background: var(--color-primary);
}

.chart__bar--primary-dark {
  fill: var(--color-primary-dark);
  background: var(--color-primary-dark);
}

.chart__bar--accent {
  fill: var(--color-accent);
  background: var(--color-accent);
}

.chart__bar--error {
  fill: var(--color-error);
  background: var(--color-error);
}

.chart__bar--soft {
  fill: var(--color-primary-soft);
  background: var(--color-primary-soft);
}

/* Average: dashed, with a dot per period */
.chart__line {
  fill: none;
  stroke: var(--color-chart-line);
  stroke-dasharray: 6 5;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 2;
  pointer-events: none;
}

.chart__dot {
  fill: var(--color-chart-line);
  stroke: var(--color-bg-card);
  stroke-width: 2;
  pointer-events: none;
}

/* Opening: the area fades in, the bars rise from the baseline, once */
.chart--enter .chart__area {
  animation: area-in 0.7s var(--ease-out) 0.7s both;
}

.chart--enter .chart__bar {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: bar-rise 0.8s var(--ease-out) calc(0.7s + var(--i, 0) * 30ms + var(--j, 0) * 40ms) both;
}

.chart--enter .chart__line,
.chart--enter .chart__dot {
  animation: area-in 0.5s var(--ease-out) 1.3s both;
}

@keyframes area-in {
  from {
    opacity: 0;
  }
}

@keyframes bar-rise {
  from {
    transform: scaleY(0);
  }
}

/* Hover card */
.chart__tip {
  position: absolute;
  top: var(--space-1);
  z-index: 1;
  padding: var(--space-3);
  border: 1px solid var(--color-border-card);
  border-radius: var(--radius-lg);
  background: var(--color-bg-card);
  box-shadow: var(--shadow-tooltip);
  transform: translateX(-50%);
  pointer-events: none;
}

.chart__tip-title {
  margin-bottom: var(--space-2);
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  color: var(--color-heading);
}

.chart__tip-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  list-style: none;
}

.chart__tip-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-xs);
  line-height: 1.33;
}

.chart__tip-swatch {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: var(--radius-full);
}

.chart__tip-swatch--area {
  background: var(--color-muted);
  opacity: 0.6;
}

.chart__tip-swatch--line {
  background: var(--color-chart-line);
}

.chart__tip-name {
  flex: 1;
  min-width: 0;
  color: var(--color-text);
  white-space: nowrap;
}

.chart__tip-value {
  font-weight: var(--font-bold);
  color: var(--color-heading);
  font-variant-numeric: tabular-nums;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--space-2) var(--space-4);
  list-style: none;
}

.legend__item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  line-height: 1.33;
  color: var(--color-text);
}

.legend__swatch {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

/* Total Pengguna is the area, so its swatch is a wider soft bar with the area's line on top */
.legend__swatch--area {
  width: 16px;
  height: 10px;
  border-top: 2px solid var(--color-muted);
  background: color-mix(in srgb, var(--color-muted) 25%, transparent);
}

.legend__line {
  width: 16px;
  height: 0;
  border-top: 2px dashed var(--color-chart-line);
}

@media (prefers-reduced-motion: reduce) {
  .chart--enter .chart__area,
  .chart--enter .chart__bar,
  .chart--enter .chart__line,
  .chart--enter .chart__dot {
    animation: none;
  }

  .chart__hit {
    transition: none;
  }
}
</style>
