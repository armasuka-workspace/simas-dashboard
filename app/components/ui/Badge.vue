<script setup lang="ts">
/**
 * Badge - Status/label badge component
 */
interface Props {
  variant?: 'default' | 'primary' | 'success' | 'error'
  size?: 'sm' | 'md'
}

withDefaults(defineProps<Props>(), {
  variant: 'default',
  size: 'md'
})
</script>

<template>
  <span class="badge" :class="[`badge--${variant}`, `badge--${size}`]">
    <slot />
  </span>
</template>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: var(--font-semibold);
  border-radius: var(--radius-full);
  white-space: nowrap;
}

/* Sizes */
.badge--sm {
  padding: 2px 8px;
  font-size: 10px;
}

.badge--md {
  padding: 3px 11px;
  font-size: var(--text-xs);
}

/* Variants */
.badge--default {
  background: var(--color-bg);
  color: var(--color-text);
  border: 1px solid var(--color-bg);
}

.badge--primary {
  background: rgba(4, 151, 135, 0.1);
  color: var(--color-primary);
  border: 1px solid rgba(4, 151, 135, 0.2);
}

.badge--success {
  background: rgba(34, 197, 94, 0.1);
  color: #16a34a;
  border: 1px solid rgba(34, 197, 94, 0.2);
}

.badge--error {
  background: rgba(214, 69, 69, 0.1);
  color: var(--color-error);
  border: 1px solid rgba(214, 69, 69, 0.2);
}
</style>
