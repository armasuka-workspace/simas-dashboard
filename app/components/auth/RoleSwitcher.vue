<script setup lang="ts">
/**
 * RoleSwitcher - Tab switcher for Admin Sekolah / Guru roles
 * iPhone Duo responsive design
 * Note: Super Admin is not visible in the role switcher
 */
import type { UserRole } from '~/composables/useAuth'

interface RoleOption {
  value: UserRole
  label: string
  iconClass: string
}

defineProps<{
  modelValue: UserRole
}>()

const emit = defineEmits<{
  'update:modelValue': [value: UserRole]
}>()

// Only visible roles: Guru (left) and Admin Sekolah (right)
// Super Admin is hidden from the UI
const roles: RoleOption[] = [
  {
    value: 'tenaga_pendidik',
    label: 'Guru',
    iconClass: 'role-icon--guru'
  },
  {
    value: 'admin_sekolah',
    label: 'Admin Sekolah',
    iconClass: 'role-icon--admin'
  }
]

// Computed references for direct access
const guruRole = computed(() => roles[0])
const adminRole = computed(() => roles[1])

const selectRole = (role: UserRole) => {
  emit('update:modelValue', role)
}
</script>

<template>
  <div class="role-switcher">
    <!-- Label -->
    <div class="role-label">
      <span>PILIH PERAN AKUN</span>
    </div>

    <!-- Tabs Container -->
    <div class="role-tabs">
      <!-- Guru Tab -->
      <button
        type="button"
        class="role-tab"
        :class="{ active: modelValue === 'tenaga_pendidik' }"
        @click="selectRole('tenaga_pendidik')"
      >
        <span v-if="guruRole" class="role-icon" :class="guruRole.iconClass" aria-hidden="true" />
        <span v-if="guruRole" class="role-text" :class="{ 'text-active': modelValue === 'tenaga_pendidik' }">
          {{ guruRole.label }}
        </span>
      </button>

      <!-- Admin Sekolah Tab -->
      <button
        type="button"
        class="role-tab"
        :class="{ active: modelValue === 'admin_sekolah' }"
        @click="selectRole('admin_sekolah')"
      >
        <span v-if="adminRole" class="role-icon" :class="adminRole.iconClass" aria-hidden="true" />
        <span v-if="adminRole" class="role-text" :class="{ 'text-active': modelValue === 'admin_sekolah' }">
          {{ adminRole.label }}
        </span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.role-switcher {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.role-label {
  text-align: center;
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
}

.role-tab {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex: 1;
  height: 50px;
  padding: 13px 17px;
  border-radius: 12px;
  border: none;
  background: transparent;
  color: var(--color-text);
  cursor: pointer;
  transition: all 0.2s ease;
}

.role-tab.active {
  background: var(--color-bg-card);
  border: 1px solid rgba(226, 232, 240, 0.8);
  box-shadow: 0px 1px 1px rgba(0, 0, 0, 0.05);
  color: var(--color-primary);
}

.role-tab:not(.active) {
  opacity: 1;
}

/* Icon: SVG used as a mask so it follows the tab's text colour (grey idle, green active) */
.role-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  background-color: currentColor;
  -webkit-mask: var(--icon) center / contain no-repeat;
  mask: var(--icon) center / contain no-repeat;
  transition: background-color 0.2s ease;
}

.role-icon--guru {
  --icon: url('~/assets/icons/person.svg');
}

.role-icon--admin {
  --icon: url('~/assets/icons/person-book.svg');
}

/* Text */
.role-text {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  white-space: nowrap;
  transition: all 0.2s ease;
}

.role-text.text-active {
  font-weight: var(--font-bold);
  color: var(--color-primary);
}

/* Mobile Responsive */
@media (max-width: 640px) {
  .role-tabs {
    padding: 5px;
    gap: 3px;
  }

  .role-tab {
    height: 44px;
    padding: 10px 12px;
  }

  .role-tab.active {
    padding: 11px 13px;
  }

  .role-icon {
    width: 20px;
    height: 20px;
  }

  .role-text {
    font-size: 12px;
  }
}

/* iPhone Duo Foldable - Small Tablets */
@media (min-width: 400px) and (max-width: 639px) {
  .role-tabs {
    padding: 6px;
  }

  .role-tab {
    height: 46px;
    padding: 11px 14px;
    gap: 6px;
  }

  .role-tab.active {
    padding: 12px 15px;
  }

  .role-icon {
    width: 22px;
    height: 22px;
  }

  .role-text {
    font-size: 13px;
  }
}

/* Landscape Mobile */
@media (max-height: 500px) and (orientation: landscape) {
  .role-tab {
    height: 36px;
    padding: 8px 10px;
    gap: 4px;
  }

  .role-tab.active {
    padding: 9px 11px;
  }

  .role-icon {
    width: 16px;
    height: 16px;
  }

  .role-text {
    font-size: 11px;
  }
}
</style>
