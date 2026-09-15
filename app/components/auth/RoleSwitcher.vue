<script setup lang="ts">
/**
 * RoleSwitcher - Tab switcher for Guru/Admin roles
 */
import type { UserRole } from '~/composables/useAuth'

interface RoleOption {
  value: UserRole
  label: string
  icon: string
  iconAlt: string
}

const props = defineProps<{
  modelValue: UserRole
}>()

const emit = defineEmits<{
  'update:modelValue': [value: UserRole]
}>()

const roles: RoleOption[] = [
  {
    value: 'guru',
    label: 'Guru',
    icon: '/icons/person.svg',
    iconAlt: 'Icon guru'
  },
  {
    value: 'admin',
    label: 'Admin Sekolah',
    icon: '/icons/person-book.svg',
    iconAlt: 'Icon admin sekolah'
  }
]

const selectRole = (role: UserRole) => {
  emit('update:modelValue', role)
}
</script>

<template>
  <div class="role-switcher">
    <!-- Label -->
    <div class="role-label">
      <span>Pilih Peran Akun</span>
    </div>

    <!-- Tabs Container -->
    <div class="role-tabs">
      <button
        v-for="role in roles"
        :key="role.value"
        type="button"
        class="role-tab"
        :class="{ active: modelValue === role.value }"
        @click="selectRole(role.value)"
      >
        <img
          :src="role.icon"
          :alt="role.iconAlt"
          class="role-icon"
          :class="{ 'icon-inactive': modelValue !== role.value }"
        />
        <span class="role-text">{{ role.label }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.role-switcher {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.role-label span {
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  color: var(--color-text);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.role-tabs {
  display: flex;
  gap: 4px;
  padding: 7px;
  background: var(--color-bg);
  border: 1px solid var(--color-bg);
  border-radius: 16px;
  position: relative;
}

.role-tab {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  border-radius: 12px;
  border: none;
  background: transparent;
  cursor: pointer;
  width: 214px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

/* Hover effect */
.role-tab::before {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(4, 151, 135, 0.05);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.role-tab:hover::before {
  opacity: 1;
}

/* Active tab */
.role-tab.active {
  padding: 13px 17px;
  width: 216px;
  background: var(--color-bg-card);
  border: 1px solid rgba(226, 232, 240, 0.8);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04);
  transform: scale(1);
}

.role-tab.active::before {
  opacity: 0;
}

/* Click animation */
.role-tab:active {
  transform: scale(0.98);
}

/* Icon */
.role-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  filter: grayscale(0%) brightness(1);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.role-icon.icon-inactive {
  filter: grayscale(100%) brightness(0.5);
  opacity: 0.7;
}

.role-tab.active .role-icon {
  filter: grayscale(0%) brightness(1);
  opacity: 1;
  transform: scale(1.1);
}

/* Text */
.role-text {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  text-align: center;
  white-space: nowrap;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.role-tab.active .role-text {
  font-weight: var(--font-bold);
  color: var(--color-primary);
}

/* Mobile: vertical layout */
@media (max-width: 640px) {
  .role-tabs {
    flex-direction: column;
    gap: var(--space-2);
  }

  .role-tab {
    width: 100%;
    padding: 10px 14px;
  }

  .role-tab.active {
    width: 100%;
    padding: 11px 15px;
  }
}
</style>
