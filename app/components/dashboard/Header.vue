<script setup lang="ts">
/**
 * Header - page title on the left, signed-in user on the right (Figma "Header").
 */
import userIcon from '~/assets/icons/user.svg'

interface Props {
  title: string
  userName: string
  dark?: boolean
  /** Show the light/dark switch (Super Admin only) */
  themeToggle?: boolean
  menuOpen?: boolean
}

withDefaults(defineProps<Props>(), { dark: false, themeToggle: true, menuOpen: false })

const emit = defineEmits<{
  onMenu: []
  onToggleTheme: []
}>()

// Hides after scrolling down a little, comes back after scrolling up a little (the thresholds stop it flickering).
// Read once per frame, so a burst of scroll events causes one class change, not many.
const hidden = ref(false)
const scrolled = ref(false)
let lastY = 0
let frame = 0
const update = () => {
  frame = 0
  const y = Math.max(window.scrollY, 0)
  const delta = y - lastY
  scrolled.value = y > 8
  if (y < 96) hidden.value = false
  else if (delta > 12) hidden.value = true
  else if (delta < -8) hidden.value = false
  else return
  lastY = y
}
const onScroll = () => {
  if (!frame) frame = requestAnimationFrame(update)
}
onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <header class="header" :class="{ 'header--hidden': hidden, 'header--scrolled': scrolled }">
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
        v-if="themeToggle"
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
/* Floating glass bar, same language as the floating sidebar: lined up with the page content, rounded, a gap above */
.header {
  --header-gap: var(--space-3);
  --header-inset: var(--space-4);
  position: sticky;
  top: var(--header-gap);
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  width: calc(100% - 2 * var(--header-inset));
  max-width: calc(1480px - 2 * var(--header-inset));
  height: var(--header-height);
  margin: var(--header-gap) auto 0;
  /* The right edge hugs the user pill so its rounding sits concentric inside the bar */
  padding: 0 var(--space-2) 0 var(--space-5);
  border: 1px solid var(--color-border-card);
  border-radius: var(--radius-2xl);
  background: var(--color-glass-panel);
  backdrop-filter: var(--blur-glass);
  will-change: transform;
  /* Coming back: decelerates into place */
  transition:
    transform 0.45s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.3s ease-out,
    box-shadow 0.3s ease;
}

.header--scrolled {
  box-shadow: var(--shadow-float);
}

/* Going away: accelerates out, a bit faster, and clears its own gap and shadow. Keyboard focus inside brings it back */
.header--hidden:not(:focus-within) {
  pointer-events: none;
  opacity: 0;
  transform: translateY(calc(-100% - var(--header-gap) - var(--space-4)));
  transition:
    transform 0.35s cubic-bezier(0.55, 0, 0.75, 0.2),
    opacity 0.25s ease-in 0.08s,
    box-shadow 0.3s ease;
}

@media (min-width: 1024px) {
  .header {
    --header-inset: var(--space-6);
  }
}

@media (prefers-reduced-motion: reduce) {
  .header,
  .header--hidden:not(:focus-within) {
    transition: opacity 0.15s linear;
  }

  .header--hidden:not(:focus-within) {
    transform: none;
  }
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
    padding-left: var(--space-3);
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
