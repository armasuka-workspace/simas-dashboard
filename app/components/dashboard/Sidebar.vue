<script setup lang="ts">
/**
 * Sidebar - dashboard navigation (Figma "Sidebar-full-admin-simas").
 * Desktop: fixed, collapses to icons. Below 1024px: off-canvas drawer opened from the header.
 */
import brandLogo from '~/assets/icons/brand-logo.svg'
import chevronsLeft from '~/assets/icons/chevrons-left.svg'

export type SidebarIcon = 'home' | 'person-plus'

export interface SidebarItem {
  to: string
  label: string
  icon: SidebarIcon
}

interface Props {
  brand: string
  items: readonly SidebarItem[]
  collapsed?: boolean
  mobileOpen?: boolean
}

withDefaults(defineProps<Props>(), {
  collapsed: false,
  mobileOpen: false
})

const emit = defineEmits<{
  onToggle: []
  onLogout: []
}>()
</script>

<template>
  <aside
    id="dashboard-sidebar"
    class="sidebar"
    :class="{ 'sidebar--collapsed': collapsed, 'sidebar--open': mobileOpen }"
    aria-label="Navigasi utama"
  >
    <div class="sidebar__brand">
      <img :src="brandLogo" alt="" class="sidebar__logo" width="42" height="42" />
      <span class="sidebar__brand-text">{{ brand }}</span>
    </div>

    <nav class="sidebar__nav">
      <NuxtLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="nav-link"
        exact-active-class="is-active"
        :title="collapsed ? item.label : undefined"
      >
        <span class="nav-link__tile" aria-hidden="true">
          <span class="nav-link__icon" :class="`nav-link__icon--${item.icon}`"></span>
        </span>
        <span class="nav-link__label">{{ item.label }}</span>
      </NuxtLink>
    </nav>

    <div class="sidebar__foot">
      <button
        type="button"
        class="nav-link nav-link--logout"
        :title="collapsed ? 'Keluar' : undefined"
        @click="emit('onLogout')"
      >
        <span class="nav-link__tile" aria-hidden="true">
        <span class="nav-link__icon nav-link__icon--logout"></span>
      </span>
        <span class="nav-link__label">Keluar</span>
      </button>
    </div>

    <button
      type="button"
      class="sidebar__toggle"
      :aria-label="collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'"
      :aria-expanded="!collapsed"
      aria-controls="dashboard-sidebar"
      @click="emit('onToggle')"
    >
      <img :src="chevronsLeft" alt="" class="sidebar__toggle-icon" width="16" height="16" />
    </button>
  </aside>
</template>

<style scoped>
.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 30;
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  width: var(--sidebar-width);
  padding: var(--space-5) var(--space-3);
  /* A faint teal wash from the top corner, so the rail has depth without another color */
  background: radial-gradient(120% 38% at 0% 0%, var(--color-primary-soft), transparent 72%), var(--color-bg-card);
  box-shadow: var(--shadow-sidebar);
  visibility: hidden;
  transform: translateX(-100%);
  transition: transform 0.2s ease, width 0.2s ease, visibility 0.2s;
}

/* Opening shows it at once (so focus can move in); closing keeps it visible until the slide-out ends */
.sidebar--open {
  visibility: visible;
  transform: translateX(0);
  transition: transform 0.2s ease, width 0.2s ease, visibility 0s;
}

.sidebar__brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 46px;
  padding: 0 var(--space-2);
  overflow: hidden;
}

.sidebar__logo {
  flex: none;
}

.sidebar__brand-text {
  font-size: var(--text-base);
  font-weight: var(--font-extrabold);
  letter-spacing: -0.01em;
  color: var(--color-heading);
  white-space: nowrap;
}

.sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding-top: var(--space-5);
  border-top: 1px solid var(--color-border-card);
}

.sidebar__foot {
  margin-top: auto;
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border-card);
}

/* Nav row (also the logout button): an icon tile and a label. Active = the whole row is filled. */
.nav-link {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  padding: 6px var(--space-4) 6px 6px;
  border: 1px solid transparent;
  border-radius: var(--radius-xl);
  background: transparent;
  font-family: var(--font-family);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  text-decoration: none;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.nav-link:hover {
  background: var(--color-nav-hover, var(--color-bg));
  color: var(--color-heading);
}

.nav-link.is-active {
  border-color: var(--nav-active-border, var(--accent-surface-border));
  background: var(--nav-active-bg, var(--accent-surface));
  color: var(--nav-active-text, var(--accent-surface-text));
  box-shadow: var(--shadow-floating);
}

.nav-link:focus-visible,
.sidebar__toggle:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.nav-link__label {
  white-space: nowrap;
}

.nav-link__tile {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  color: var(--color-text);
  transition: background-color 0.15s ease, color 0.15s ease;
}

.nav-link:hover .nav-link__tile {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}

/* On the filled row the tile is a soft lighter chip of the row's own text color */
.nav-link.is-active .nav-link__tile {
  background: var(--nav-active-tile-bg, color-mix(in srgb, currentColor 16%, transparent));
  color: var(--nav-active-tile-text, inherit);
}

/* The SVG files carry their own fixed color, so they are used as a mask to follow the text color */
.nav-link__icon {
  width: 18px;
  height: 18px;
  background-color: currentColor;
  mask: var(--icon) center / contain no-repeat;
}

.nav-link__icon--home {
  --icon: url('~/assets/icons/home.svg');
}

.nav-link__icon--person-plus {
  --icon: url('~/assets/icons/person-plus.svg');
}

.nav-link__icon--logout {
  --icon: url('~/assets/icons/arrow-right-from-square.svg');
}

.nav-link--logout:hover {
  background: var(--color-error-bg);
  color: var(--color-error);
}

.nav-link--logout:hover .nav-link__tile {
  background: transparent;
  color: var(--color-error);
}

/* Collapse button, sitting on the sidebar's right edge */
.sidebar__toggle {
  position: absolute;
  top: 50%;
  right: -14px;
  display: none;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: var(--radius-full);
  background: var(--color-primary-soft);
  box-shadow: var(--shadow-toggle);
  cursor: pointer;
  transform: translateY(-50%);
}

.sidebar__toggle-icon {
  transition: transform 0.2s ease;
}

@media (min-width: 1024px) {
  /* Floating rounded rail, like the reference */
  .sidebar {
    inset: var(--space-3) auto var(--space-3) var(--space-3);
    border: 1px solid var(--color-border-card);
    border-radius: var(--radius-2xl);
    box-shadow: var(--shadow-panel);
    visibility: visible;
    transform: none;
  }

  .sidebar__toggle {
    display: flex;
  }

  .sidebar--collapsed {
    width: var(--sidebar-width-collapsed);
  }

  .sidebar--collapsed .sidebar__brand-text,
  .sidebar--collapsed .nav-link__label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
  }

  .sidebar--collapsed .sidebar__brand {
    justify-content: center;
    padding: 0;
  }

  .sidebar--collapsed .nav-link {
    width: 44px;
    margin-inline: auto;
    padding: var(--space-1);
  }

  .sidebar--collapsed .sidebar__toggle-icon {
    transform: rotate(180deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sidebar,
  .sidebar__toggle-icon,
  .nav-link {
    transition: none;
  }
}
</style>
