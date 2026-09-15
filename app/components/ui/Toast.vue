<script setup lang="ts">
/**
 * Toast Notification Component
 * Lightweight notification for success/error/info feedback
 */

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

const iconSrc = computed(() => {
  switch (props.type) {
    case 'success':
      return '/icons/check-circle.svg'
    case 'error':
      return '/icons/x-circle.svg'
    default:
      return '/icons/info-circle.svg'
  }
})
</script>

<template>
  <Transition name="toast">
    <div v-if="isVisible" class="toast" :class="`toast--${type}`" role="alert">
      <img :src="iconSrc" alt="" class="toast-icon" />
      <p class="toast-message">{{ message }}</p>
      <button class="toast-close" @click="emit('close')" aria-label="Close">
        <img src="/icons/x.svg" alt="" class="close-icon" />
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
  filter: invert(38%) sepia(55%) saturate(500%) hue-rotate(130deg) brightness(90%) contrast(90%);
}

.toast--error .toast-icon {
  filter: invert(35%) sepia(60%) saturate(600%) hue-rotate(320deg) brightness(90%) contrast(90%);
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
