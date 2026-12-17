<script setup lang="ts">
/**
 * SchoolStatusBadge - a school's verification status as a pill (Figma tracking table / Proses Pendaftaran).
 * Color always comes with the text label (PRD 7, accessibility).
 */
interface Props {
  status: string | undefined
}

const props = defineProps<Props>()
const meta = computed(() => schoolStatusMeta(props.status))
</script>

<template>
  <span class="status" :class="`status--${meta.tone}`">{{ meta.label }}</span>
</template>

<style scoped>
.status {
  display: inline-flex;
  align-items: center;
  padding: 3px var(--space-2);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  line-height: 1rem;
  white-space: nowrap;
}

.status--pending {
  background: var(--color-error-soft);
  color: var(--color-error-strong);
}

.status--warning {
  background: var(--color-warning-bg);
  color: var(--color-warning-text);
}

.status--success {
  background: var(--color-success-bg);
  color: var(--color-success-text);
}

.status--danger {
  background: var(--color-error-strong);
  color: var(--color-text-white);
}

.status--muted {
  background: var(--color-border-gray);
  color: var(--color-text);
}
</style>
