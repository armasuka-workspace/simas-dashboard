<script setup lang="ts">
/**
 * InviteDialog - asks for the school admin's email and name before a registration link is generated.
 * The backend (#12) requires both and emails the link to that address. Native <dialog>: focus trap and Escape come with it.
 */
export interface InvitePayload {
  email: string
  name: string
}

interface Props {
  open: boolean
  loading?: boolean
  error?: string | null
}

const props = withDefaults(defineProps<Props>(), { loading: false, error: null })

const emit = defineEmits<{
  onClose: []
  onSubmit: [payload: InvitePayload]
}>()

const dialog = ref<HTMLDialogElement | null>(null)
const form = reactive({ email: '', name: '' })
const errors = reactive({ email: '', name: '' })

watch(() => props.open, (open) => {
  const el = dialog.value
  if (!el) return
  if (open && !el.open) {
    form.email = ''
    form.name = ''
    errors.email = ''
    errors.name = ''
    el.showModal()
  } else if (!open && el.open) {
    el.close()
  }
})

const submit = () => {
  errors.email = ''
  errors.name = ''
  const email = form.email.trim()
  if (!email) errors.email = 'Email wajib diisi'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Format email tidak valid'
  if (!form.name.trim()) errors.name = 'Nama wajib diisi'
  if (errors.email || errors.name) return
  emit('onSubmit', { email, name: form.name.trim() })
}
</script>

<template>
  <dialog
    ref="dialog"
    class="dialog"
    aria-labelledby="invite-dialog-title"
    @close="emit('onClose')"
    @cancel="loading && $event.preventDefault()"
    @click.self="!loading && dialog?.close()"
  >
    <form class="dialog__form" novalidate @submit.prevent="submit">
      <header class="dialog__head">
        <h2 id="invite-dialog-title" class="dialog__title">Tujuan Tautan Registrasi</h2>
        <p class="dialog__desc">
          Tautan dikirim ke email admin sekolah, berlaku 7 hari dan hanya bisa dipakai sekali.
        </p>
      </header>

      <UiTextInput
        v-model="form.email"
        label="Email Admin Sekolah"
        type="email"
        placeholder="admin@sekolah.sch.id"
        required
        :error="errors.email"
      />
      <UiTextInput
        v-model="form.name"
        label="Nama Admin Sekolah"
        placeholder="Masukkan nama admin sekolah"
        required
        :error="errors.name"
      />

      <p v-if="error" class="dialog__error" role="alert">{{ error }}</p>

      <div class="dialog__actions">
        <UiButton type="button" variant="secondary" :disabled="loading" @click="dialog?.close()">Batal</UiButton>
        <UiButton type="submit" :loading="loading">Generate Tautan</UiButton>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
.dialog {
  width: min(440px, calc(100vw - var(--space-8)));
  padding: 0;
  margin: auto;
  border: 1px solid var(--color-border-card);
  border-radius: var(--radius-lg);
  background: var(--color-bg-card);
  color: var(--color-text);
  box-shadow: var(--shadow-float);
}

.dialog::backdrop {
  background: var(--color-overlay);
}

.dialog__form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-6);
}

.dialog__title {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  line-height: 1.75rem;
  color: var(--color-heading);
}

.dialog__desc {
  font-size: var(--text-sm);
  line-height: 1.25rem;
}

.dialog__error {
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--color-error-bg);
  font-size: var(--text-sm);
  color: var(--color-error);
}

.dialog__actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-3);
}
</style>
