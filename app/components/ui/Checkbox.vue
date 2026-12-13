<script setup lang="ts">
/**
 * Checkbox - Custom styled checkbox
 */
interface Props {
  modelValue: boolean
  label?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  label: undefined,
  disabled: false
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const toggle = () => {
  if (!props.disabled) {
    emit('update:modelValue', !props.modelValue)
  }
}
</script>

<template>
  <label class="checkbox-wrapper" :class="{ disabled }">
    <div class="checkbox" :class="{ checked: modelValue }">
      <input
        type="checkbox"
        :checked="modelValue"
        :disabled="disabled"
        class="checkbox-input"
        @change="toggle"
      />

      <!-- Checkmark Icon -->
      <svg
        v-if="modelValue"
        class="check-icon"
        width="10"
        height="8"
        viewBox="0 0 10 8"
        fill="none"
      >
        <path
          d="M1 4L3.5 6.5L9 1"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </div>

    <span v-if="label" class="checkbox-label">{{ label }}</span>
  </label>
</template>

<style scoped>
.checkbox-wrapper {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
}

.checkbox-wrapper.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.checkbox {
  position: relative;
  width: 16px;
  height: 16px;
  border: 1px solid var(--color-text-light);
  border-radius: var(--radius-sm);
  background: var(--color-bg-card);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.checkbox.checked {
  background: var(--color-primary);
  border-color: var(--color-primary);
}

.checkbox-input {
  position: absolute;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.checkbox-wrapper.disabled .checkbox-input {
  cursor: not-allowed;
}

.check-icon {
  color: white;
  flex-shrink: 0;
}

.checkbox-label {
  font-size: var(--text-sm);
  color: var(--color-text);
}
</style>
