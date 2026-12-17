<script setup lang="ts">
/**
 * StatCard - one KPI of the band at the top of the home page (Figma "Metric").
 * It has no surface of its own: the page provides the background (the Super Admin band, or a card per KPI on the
 * Admin Sekolah home). `icon` adds the tinted icon tile next to the label (Figma "Accent"); the band shows none.
 * The number counts up once when the page opens.
 */
interface Props {
  label: string
  value: number
  unit: string
  /** Imported SVG URL */
  icon?: string
}

const props = defineProps<Props>()

const shown = useCountUp(() => props.value, { duration: 900 })
</script>

<template>
  <article class="stat-card">
    <div class="stat-card__head">
      <p class="stat-card__label">{{ label }}</p>
      <span v-if="icon" class="stat-card__icon">
        <img :src="icon" alt="" width="20" height="20" />
      </span>
    </div>
    <div class="stat-card__body">
      <p class="stat-card__value">
        <span aria-hidden="true">{{ formatNumber(shown) }}</span>
        <span class="sr-only">{{ formatNumber(value) }}</span>
      </p>
      <p class="stat-card__unit">{{ unit }}</p>
    </div>
  </article>
</template>

<style scoped>
.stat-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--space-3);
  min-height: 96px;
  padding: var(--space-4) var(--space-5);
  color: var(--accent-surface-text, var(--color-heading));
  container-type: inline-size;
}

.stat-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.stat-card__icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-lg);
  background: var(--color-primary-soft);
}

.stat-card__label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  line-height: 1.33;
}

/* Value and unit share a baseline; the unit wraps under a long number */
.stat-card__body {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 var(--space-2);
}

.stat-card__value {
  /* Shrinks with the cell so the longest number (13,245,890) never overflows */
  font-size: clamp(var(--text-xl), 13cqw, var(--text-3xl));
  font-weight: var(--font-extrabold);
  line-height: 1.15;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.stat-card__unit {
  font-size: var(--text-xs);
  line-height: 1.33;
}
</style>
