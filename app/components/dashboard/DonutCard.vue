<script setup lang="ts">
/**
 * DonutCard - a status breakdown as a small ring with its total and legend (Figma "verification-status-card").
 * Sits as a glass chip over the map's bottom-left corner; on narrow screens it is an ordinary tile under the map.
 */
import type { StatusSlice } from '~/composables/useBeranda'

interface Props {
  title: string
  slices: readonly StatusSlice[]
}

const props = defineProps<Props>()

const SIZE = 180
const STROKE = 26
const RADIUS = SIZE / 2 - STROKE / 2

const total = computed(() => props.slices.reduce((sum, s) => sum + s.value, 0))
const arcs = computed(() => donutArcs(props.slices.map(s => s.value), RADIUS))
const percent = (value: number) => (total.value > 0 ? Math.round((value / total.value) * 100) : 0)

const summary = computed(() =>
  `${props.title}: ${props.slices.map(s => `${s.label} ${formatNumber(s.value)} (${percent(s.value)}%)`).join(', ')}`
)
</script>

<template>
  <section class="donut-card" :aria-label="title">
    <svg class="donut" :width="SIZE" :height="SIZE" :viewBox="`0 0 ${SIZE} ${SIZE}`" role="img" :aria-label="summary">
      <g :transform="`rotate(-90 ${SIZE / 2} ${SIZE / 2})`">
        <circle
          v-for="(slice, i) in slices"
          :key="slice.key"
          class="donut__slice"
          :class="`donut__slice--${slice.tone}`"
          :cx="SIZE / 2"
          :cy="SIZE / 2"
          :r="RADIUS"
          :stroke-width="STROKE"
          :stroke-dasharray="arcs[i]?.dash"
          :stroke-dashoffset="arcs[i]?.offset"
        >
          <title>{{ slice.label }}: {{ formatNumber(slice.value) }} ({{ percent(slice.value) }}%)</title>
        </circle>
      </g>
    </svg>

    <div class="donut-card__text">
      <h2 class="donut-card__title">{{ title }}</h2>
      <p class="donut-card__total">Total <strong>{{ formatNumber(total) }}</strong></p>
      <ul class="donut-card__legend">
        <li v-for="slice in slices" :key="slice.key" class="donut-card__legend-item">
          <span class="donut-card__dot" :class="`donut__slice--${slice.tone}`"></span>
          {{ slice.label }}
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.donut-card {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  min-width: 0;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--panel-border, var(--color-border-card));
  border-radius: var(--radius-xl);
  background: var(--panel-bg, var(--color-bg-card));
  box-shadow: var(--panel-shadow, var(--shadow-panel));
  backdrop-filter: var(--panel-blur, none);
}

.donut {
  flex: none;
  width: 64px;
  height: 64px;
  animation: donut-in 0.6s var(--ease-out) 0.5s both;
}

.donut__slice {
  fill: none;
}

.donut__slice--primary {
  stroke: var(--color-primary);
  background: var(--color-primary);
}

.donut__slice--accent {
  stroke: var(--color-accent);
  background: var(--color-accent);
}

.donut__slice--error {
  stroke: var(--color-error);
  background: var(--color-error);
}

.donut__slice--muted {
  stroke: var(--color-muted);
  background: var(--color-muted);
}

.donut-card__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  animation: chip-in 0.5s var(--ease-out) 0.5s both;
}

.donut-card__title {
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  line-height: 1.4;
  color: var(--color-heading);
}

.donut-card__total {
  font-size: var(--text-xs);
  line-height: 1.33;
  color: var(--color-text);
}

.donut-card__total strong {
  font-weight: var(--font-bold);
  color: var(--color-heading);
  font-variant-numeric: tabular-nums;
}

.donut-card__legend {
  display: flex;
  flex-wrap: wrap;
  gap: 2px var(--space-3);
  margin-top: 2px;
  list-style: none;
}

.donut-card__legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  line-height: 1.33;
  color: var(--color-text);
}

.donut-card__dot {
  width: 8px;
  height: 8px;
  border-radius: var(--radius-full);
}

@keyframes donut-in {
  from {
    opacity: 0;
    transform: rotate(-140deg) scale(0.7);
  }
}

@keyframes chip-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .donut,
  .donut-card__text {
    animation: none;
  }
}
</style>
