<script setup lang="ts">
/**
 * ConfirmDialog - asks "are you sure?" before an action that cannot be undone (PRD 3.4 step 7: the verification
 * decision is confirmed before it is saved). Native <dialog>: focus trap and Escape come with it.
 * While `loading`, it cannot be closed, so the answer to the request is never lost behind a closed dialog.
 */
interface Props {
  open: boolean
  title: string
  confirmLabel: string
  /** `danger` styles the confirm button red (Tolak) */
  tone?: 'primary' | 'danger'
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), { tone: 'primary', loading: false })

const emit = defineEmits<{
  onClose: []
  onConfirm: []
}>()

const dialog = ref<HTMLDialogElement | null>(null)

watch(() => props.open, (open) => {
  const el = dialog.value
  if (!el) return
  if (open && !el.open) el.showModal()
  else if (!open && el.open) el.close()
})
</script>

<template>
  <dialog
    ref="dialog"
    class="dialog"
    aria-labelledby="confirm-dialog-title"
    @close="emit('onClose')"
    @cancel="loading && $event.preventDefault()"
    @click.self="!loading && dialog?.close()"
  >
    <div class="dialog__body">
      <h2 id="confirm-dialog-title" class="dialog__title">{{ title }}</h2>
      <div class="dialog__text"><slot /></div>
      <div class="dialog__actions">
        <UiButton type="button" variant="secondary" :disabled="loading" @click="dialog?.close()">Batal</UiButton>
        <button
          type="button"
          class="dialog__confirm"
          :class="`dialog__confirm--${tone}`"
          :disabled="loading"
          :aria-busy="loading"
          @click="emit('onConfirm')"
        >
          {{ loading ? 'Sedang memproses verifikasi...' : confirmLabel }}
        </button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.dialog {
  width: min(460px, calc(100vw - var(--space-8)));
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

.dialog__body {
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

.dialog__text {
  font-size: var(--text-sm);
  line-height: 1.25rem;
}

.dialog__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-3);
}

.dialog__confirm {
  min-height: 40px;
  padding: 0 var(--space-5);
  border: 0;
  border-radius: var(--radius-md);
  font-family: var(--font-family);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text-white);
  cursor: pointer;
}

.dialog__confirm--primary {
  background: var(--color-primary);
}

.dialog__confirm--danger {
  background: var(--color-error-strong);
}

.dialog__confirm:disabled {
  opacity: 0.6;
  cursor: progress;
}

.dialog__confirm:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
</style>
