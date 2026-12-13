<script setup lang="ts">
/**
 * PasswordInput - Password field with visibility toggle
 */
interface Props {
  modelValue: string
  label?: string
  placeholder?: string
  error?: string
  required?: boolean
}

withDefaults(defineProps<Props>(), {
  label: undefined,
  placeholder: undefined,
  error: undefined,
  required: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'toggle-visibility': []
}>()

const showPassword = ref(false)

const inputType = computed(() => showPassword.value ? 'text' : 'password')

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}

const toggleVisibility = () => {
  showPassword.value = !showPassword.value
  emit('toggle-visibility')
}
</script>

<template>
  <div class="password-field">
    <!-- Label -->
    <label v-if="label" class="field-label">
      {{ label }}
      <span v-if="required" class="required">*</span>
    </label>

    <!-- Password Input -->
    <div class="input-wrapper" :class="{ 'has-error': error }">
      <input
        :type="inputType"
        :value="modelValue"
        :placeholder="placeholder || 'Masukkan kata sandi'"
        class="input"
        @input="handleInput"
      />

      <!-- Password Dots Indicator -->
      <div v-if="modelValue && !showPassword" class="password-dots">
        <span
          v-for="i in Math.min(modelValue.length, 12)"
          :key="i"
          class="dot"
          :class="{ 'dot-error': error }"
        />
      </div>

      <!-- Toggle Button -->
      <button
        type="button"
        class="toggle-btn"
        tabindex="-1"
        @click="toggleVisibility"
      >
        <img
          src="~/assets/icons/eye.svg"
          alt="Toggle visibility"
          class="toggle-icon"
        />
      </button>
    </div>

    <!-- Error Message -->
    <p v-if="error" class="error-message">{{ error }}</p>
  </div>
</template>

<style scoped>
.password-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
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
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-field);
  overflow: hidden;
  transition: border-color 0.2s ease;
}

.input-wrapper:focus-within {
  border-color: var(--color-primary);
}

.input-wrapper.has-error {
  border-color: var(--color-error);
}

.input {
  flex: 1;
  width: 100%;
  height: 40px;
  padding: 8px 12px;
  padding-right: 0;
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

/* Password Dots */
.password-dots {
  display: flex;
  gap: 4px;
  align-items: center;
  padding-right: 8px;
  flex-shrink: 0;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: var(--radius-full);
  background-color: var(--color-text);
}

.dot.dot-error {
  background-color: var(--color-error);
}

/* Toggle Button */
.toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  background: none;
  border: none;
  cursor: pointer;
  flex-shrink: 0;
}

.toggle-icon {
  width: 12px;
  height: 12px;
}

.error-message {
  font-size: var(--text-xs);
  color: var(--color-error);
  line-height: var(--leading-normal);
}
</style>
