<script setup lang="ts">
/**
 * SampleNote - says the numbers nearby are sample data, so nobody reads them as real.
 * Remove its usages once the backend endpoints exist.
 */
</script>

<template>
  <p class="sample-note" role="note">
    <strong>Data contoh</strong>: <slot>angka di bagian ini belum berasal dari server.</slot>
  </p>
</template>

<style scoped>
.sample-note {
  /* Hug the text inside a flex column or a grid */
  align-self: flex-start;
  justify-self: start;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  background: var(--color-warning-bg);
  color: var(--color-warning-text);
  font-size: var(--text-xs);
  line-height: var(--leading-normal);
}
</style>
