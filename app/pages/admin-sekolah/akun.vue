<script setup lang="ts">
/**
 * Admin Sekolah - Akun: the school's profile (PRD FR-09: nama sekolah, domisili, email sekolah, NPSN).
 * Read-only for now; editing (#26) comes with its own design.
 */
import userIcon from '~/assets/icons/user.svg'

definePageMeta({ layout: 'dashboard', title: 'Akun' })

useHead({ title: 'Akun' })

const { status, error, fields, load } = useProfilSekolah()

onMounted(load)
</script>

<template>
  <section class="profile" aria-labelledby="profile-title" :aria-busy="status === 'loading'">
    <div class="profile__head">
      <span class="profile__avatar">
        <img :src="userIcon" alt="" width="20" height="20" />
      </span>
      <h2 id="profile-title" class="profile__title">Profil Sekolah</h2>
    </div>

    <div v-if="status === 'error'" class="profile__error" role="alert">
      <p>{{ error }}</p>
      <UiButton variant="secondary" size="sm" @click="load">Coba lagi</UiButton>
    </div>

    <dl v-else class="profile__list">
      <div v-for="field in fields" :key="field.key" class="profile__row">
        <dt class="profile__label">{{ field.label }}</dt>
        <dd class="profile__value">
          <span v-if="status !== 'ready'" class="profile__skeleton" aria-hidden="true"></span>
          <template v-else>{{ field.value }}</template>
        </dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.profile {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  max-width: 720px;
  padding: var(--space-6);
  border: 1px solid var(--color-border-card);
  border-radius: var(--radius-xl);
  background: var(--color-bg-card);
  box-shadow: var(--shadow-panel);
}

.profile__head {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.profile__avatar {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-lg);
  background: var(--color-primary-soft);
}

.profile__title {
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  line-height: 1.55;
  color: var(--color-heading);
}

.profile__list {
  display: flex;
  flex-direction: column;
}

.profile__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-1);
  padding: var(--space-4) 0;
  border-top: 1px solid var(--color-border-card);
}

.profile__label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  line-height: 1.33;
  color: var(--color-text);
}

.profile__value {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  line-height: 1.43;
  color: var(--color-heading);
  overflow-wrap: anywhere;
}

.profile__skeleton {
  display: block;
  width: 60%;
  height: 1em;
  border-radius: var(--radius-sm);
  background: var(--color-bg);
}

.profile__error {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-error-bg);
  font-size: var(--text-sm);
  color: var(--color-error);
}

@media (min-width: 640px) {
  .profile__row {
    grid-template-columns: 200px minmax(0, 1fr);
    align-items: baseline;
    gap: var(--space-4);
  }
}
</style>
