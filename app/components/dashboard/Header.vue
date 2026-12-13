<script setup lang="ts">
/**
 * Header - page title on the left, signed-in user on the right (Figma "Header").
 */
import userIcon from '~/assets/icons/user.svg'

interface Props {
  title: string
  userName: string
  dark?: boolean
  menuOpen?: boolean
}

withDefaults(defineProps<Props>(), { dark: false, menuOpen: false })

const emit = defineEmits<{
  onMenu: []
  onToggleTheme: []
}>()
</script>

<template>
  <header class="header">
    <div class="header__start">
      <button
        type="button"
        class="header__menu"
        aria-label="Buka menu navigasi"
        aria-controls="dashboard-sidebar"
        :aria-expanded="menuOpen"
        @click="emit('onMenu')"
      >
        <span class="header__menu-bars" aria-hidden="true"></span>
      </button>
      <h1 class="header__title">{{ title }}</h1>
    </div>

    <div class="header__end">
      <button
        type="button"
        class="header__theme"
        :aria-label="dark ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'"
        :title="dark ? 'Mode terang' : 'Mode gelap'"
        @click="emit('onToggleTheme')"
      >
        <span class="header__theme-icon" :class="dark ? 'header__theme-icon--sun' : 'header__theme-icon--moon'" aria-hidden="true"></span>
      </button>

      <div class="header__user">
        <span class="header__avatar">
          <img :src="userIcon" alt="" width="16" height="16" />
        </span>
        <span class="header__name">{{ userName }}</span>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  height: var(--header-height);
  padding: 0 var(--space-6);
  background: var(--color-glass);
  backdrop-filter: var(--blur-glass);
}

.header__start {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}

.header__title {
  overflow: hidden;
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  line-height: 1.5;
  color: var(--color-heading);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header__end {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--space-3);
}

/* Theme switch: icon follows the text color, so it works in both themes */
.header__theme {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 1px solid var(--color-border-card);
  border-radius: var(--radius-full);
  background: var(--color-bg-card);
  color: var(--color-heading);
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.header__theme:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.header__theme:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.header__theme-icon {
  width: 18px;
  height: 18px;
  background-color: currentColor;
  mask: var(--icon) center / contain no-repeat;
}

.header__theme-icon--sun {
  --icon: url('~/assets/icons/sun.svg');
}

.header__theme-icon--moon {
  --icon: url('~/assets/icons/moon.svg');
}

.header__user {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--space-3);
  padding: 5px 15px 5px 6px;
  border: 1px solid var(--color-border-card);
  border-radius: var(--radius-full);
  background: var(--color-bg-card);
}

.header__avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-full);
  background: var(--color-primary-soft);
}

.header__name {
  max-width: 180px;
  overflow: hidden;
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  color: var(--color-heading);
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Hamburger: only where the sidebar is a drawer */
.header__menu {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 1px solid var(--color-border-card);
  border-radius: var(--radius-md);
  background: var(--color-bg-card);
  cursor: pointer;
}

.header__menu:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.header__menu-bars,
.header__menu-bars::before,
.header__menu-bars::after {
  display: block;
  width: 16px;
  height: 2px;
  border-radius: var(--radius-full);
  background: var(--color-heading);
}

.header__menu-bars {
  position: relative;
}

.header__menu-bars::before,
.header__menu-bars::after {
  position: absolute;
  left: 0;
  content: '';
}

.header__menu-bars::before {
  top: -5px;
}

.header__menu-bars::after {
  top: 5px;
}

@media (min-width: 1024px) {
  .header__menu {
    display: none;
  }
}

@media (max-width: 640px) {
  .header {
    padding: 0 var(--space-4);
  }

  .header__name {
    max-width: 110px;
  }
}

/* Very narrow: avatar only; the name stays available to screen readers */
@media (max-width: 480px) {
  .header__user {
    padding-right: 6px;
  }

  .header__name {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
  }
}
</style>
