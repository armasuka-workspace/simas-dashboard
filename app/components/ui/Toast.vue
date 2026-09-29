<script setup lang="ts">
/**
 * Toast Notification Component
 * Lightweight notification for success/error/info feedback
 */

// Icon paths for inline SVG
const iconPaths = {
  success: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  error: 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z',
  info: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
}

interface Props {
  type?: 'success' | 'error' | 'info'
  message: string
  duration?: number
}

const props = withDefaults(defineProps<Props>(), {
  type: 'info',
  duration: 4000
})

const emit = defineEmits<{
  close: []
}>()

const isVisible = ref(true)

onMounted(() => {
  setTimeout(() => {
    isVisible.value = false
    setTimeout(() => emit('close'), 300)
  }, props.duration)
})
</script>

<template>
  <Transition name="toast">
    <div v-if="isVisible" class="toast" :class="`toast--${type}`" role="alert">
      <svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path :d="iconPaths[type]" />
      </svg>
      <p class="toast-message">{{ message }}</p>
      <button class="toast-close" @click="emit('close')" aria-label="Close">
        <svg class="close-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  </Transition>
</template>

<style scoped>
.toast {
  position: fixed;
  top: var(--space-6);
  right: var(--space-6);
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-toast);
  z-index: 9999;
  min-width: 320px;
  max-width: 480px;
}

.toast--success {
  background: var(--color-success-bg, #e6f7f5);
  border: 1px solid var(--color-success, #049787);
}

.toast--error {
  background: var(--color-error-bg, #fef2f2);
  border: 1px solid var(--color-error, #d64545);
}

.toast--info {
  background: var(--color-primary-light-bg, #e6f7f5);
  border: 1px solid var(--color-primary, #049787);
}

.toast-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.toast--success .toast-icon {
  color: var(--color-success);
}

.toast--error .toast-icon {
  color: var(--color-error);
}

.toast--info .toast-icon {
  color: var(--color-primary);
}

.toast-message {
  flex: 1;
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-heading);
  line-height: var(--leading-normal);
}

.toast--success .toast-message {
  color: var(--color-success);
}

.toast--error .toast-message {
  color: var(--color-error);
}

.toast-close {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-1);
  background: none;
  border: none;
  cursor: pointer;
  border-radius: var(--radius-md);
  transition: background-color 0.15s ease;
}

.toast-close:hover {
  background: rgba(0, 0, 0, 0.05);
}

.close-icon {
  width: 14px;
  height: 14px;
  color: var(--color-text);
  opacity: 0.6;
}

/* Transition */
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(100px);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(100px);
}
</style>
