<script setup lang="ts">
/**
 * TextInput - Base text input component
 */
interface Props {
  modelValue: string
  label?: string
  placeholder?: string
  type?: 'text' | 'email' | 'password' | 'number'
  error?: string
  required?: boolean
  disabled?: boolean
}

withDefaults(defineProps<Props>(), {
  label: undefined,
  placeholder: undefined,
  type: 'text',
  error: undefined,
  required: false,
  disabled: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div class="input-field">
    <!-- Label -->
    <label v-if="label" class="input-label">
      {{ label }}
      <span v-if="required" class="required">*</span>
    </label>

    <!-- Input Wrapper -->
    <div class="input-wrapper" :class="{ 'has-error': error, disabled }">
      <input
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        class="input"
        @input="handleInput"
      />

      <!-- Password toggle slot -->
      <slot name="suffix" />
    </div>

    <!-- Error Message -->
    <p v-if="error" class="error-message">{{ error }}</p>
  </div>
</template>

<style scoped>
.input-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.input-label {
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  color: var(--color-text);
}

.required {
  color: var(--color-error);
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border-field);
  border-radius: 12px;
  box-shadow: var(--shadow-field);
  overflow: hidden;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.input-wrapper:focus-within {
  border-color: var(--color-primary);
  box-shadow: var(--shadow-field), 0 0 0 3px rgba(4, 151, 135, 0.1);
}

.input-wrapper.has-error {
  border-color: var(--color-error);
}

.input-wrapper.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.input {
  flex: 1;
  width: 100%;
  height: 40px;
  padding: 8px 12px;
  border: none;
  background: transparent;
  font-family: var(--font-family);
  font-size: var(--text-sm);
  color: var(--color-text);
  outline: none;
}

.input::placeholder {
  color: var(--color-text-light);
}

.input:disabled {
  cursor: not-allowed;
}

.error-message {
  font-size: var(--text-xs);
  color: var(--color-error);
  line-height: var(--leading-normal);
}
</style>
