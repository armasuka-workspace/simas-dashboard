<script setup lang="ts">
/**
 * Button - Primary button component
 */
interface Props {
  type?: 'button' | 'submit' | 'reset'
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  loading?: boolean
  filled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'button',
  variant: 'primary',
  size: 'md',
  disabled: false,
  loading: false,
  filled: false
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const handleClick = (event: MouseEvent) => {
  if (!props.disabled && !props.loading) {
    emit('click', event)
  }
}
</script>

<template>
  <button
    :type="type"
    class="btn"
    :class="[
      `btn--${variant}`,
      `btn--${size}`,
      { 'btn--loading': loading, 'btn--disabled': disabled, 'btn--filled': filled && !disabled }
    ]"
    :disabled="disabled || loading"
    @click="handleClick"
  >
    <!-- Loading Spinner -->
    <svg
      v-if="loading"
      class="spinner"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        class="spinner-track"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        stroke-width="4"
      />
      <path
        class="spinner-head"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        fill="currentColor"
      />
    </svg>

    <!-- Button Content -->
    <span class="btn-content" :class="{ invisible: loading }">
      <slot />
    </span>
  </button>
</template>

<style scoped>
.btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: var(--font-family);
  font-weight: var(--font-semibold);
  border: none;
  border-radius: var(--radius-xl);
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

/* Sizes */
.btn--sm {
  height: 32px;
  padding: 0 12px;
  font-size: var(--text-xs);
}

.btn--md {
  height: 40px;
  padding: 0 16px;
  font-size: var(--text-sm);
}

.btn--lg {
  height: 48px;
  padding: 0 24px;
  font-size: var(--text-base);
}

/* Variants */
.btn--primary {
  background: var(--color-primary);
  color: var(--color-text-white);
}

.btn--primary:hover:not(:disabled) {
  background: var(--color-primary-dark);
}

.btn--secondary {
  background: var(--color-bg);
  color: var(--color-text);
  border: 1px solid var(--color-border-field);
}

.btn--secondary:hover:not(:disabled) {
  background: var(--color-border);
}

.btn--ghost {
  background: transparent;
  color: var(--color-primary);
}

.btn--ghost:hover:not(:disabled) {
  background: rgba(4, 151, 135, 0.1);
}

/* States */
.btn--disabled,
.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background: var(--color-border-gray) !important;
  color: var(--color-text-light) !important;
}

.btn--filled {
  background: var(--color-primary);
  color: var(--color-text-white);
  cursor: pointer;
}

.btn--filled:hover:not(:disabled) {
  background: var(--color-primary-dark);
}

.btn--loading {
  cursor: wait;
}

/* Loading Spinner */
.spinner {
  position: absolute;
  animation: spin 1s linear infinite;
}

.spinner-track {
  opacity: 0.25;
}

.spinner-head {
  opacity: 0.75;
}

.btn-content {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-content.invisible {
  visibility: hidden;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
