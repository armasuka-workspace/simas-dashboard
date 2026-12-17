<script setup lang="ts">
/**
 * Sidebar - dashboard navigation (Figma "Sidebar-full-admin-simas").
 * Desktop: fixed full-height rail, collapses to icons. Below 1024px: off-canvas drawer opened from the header.
 * A group ("Manajemen Sekolah") opens and closes its sub-menu; collapsed, its children show as plain icons.
 */
import brandLogo from '~/assets/icons/brand-logo.svg'
import chevronsLeft from '~/assets/icons/chevrons-left.svg'

export type SidebarIcon =
  | 'home' | 'users' | 'link' | 'square-chart-bar' | 'person-plus'
  | 'presensi' | 'file-text' | 'files' | 'history' | 'user'

export interface SidebarItem {
  to: string
  label: string
  icon: SidebarIcon
  /** Menu from the design whose page does not exist yet: shown, not clickable */
  soon?: boolean
  /** Other pages that belong to this menu (path prefixes), so it stays marked active there */
  activeFor?: readonly string[]
}

export interface SidebarGroup {
  label: string
  icon: SidebarIcon
  children: readonly SidebarItem[]
}

export type SidebarEntry = SidebarItem | SidebarGroup

interface Props {
  brand: string
  items: readonly SidebarEntry[]
  collapsed?: boolean
  mobileOpen?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  collapsed: false,
  mobileOpen: false
})

const emit = defineEmits<{
  onToggle: []
  onLogout: []
}>()

const route = useRoute()
const isActive = (item: SidebarItem) =>
  route.path === item.to || Boolean(item.activeFor?.some(prefix => route.path.startsWith(prefix)))

// Groups start open, as in the design
const closedGroups = ref<string[]>([])
const isOpen = (group: SidebarGroup) => props.collapsed || !closedGroups.value.includes(group.label)
const toggleGroup = (group: SidebarGroup) => {
  closedGroups.value = closedGroups.value.includes(group.label)
    ? closedGroups.value.filter(label => label !== group.label)
    : [...closedGroups.value, group.label]
}

type Row =
  | { kind: 'group', group: SidebarGroup }
  | { kind: 'link', item: SidebarItem, sub: boolean }

// One flat list, so a link is rendered by one template whether it is top-level or inside a group
const rows = computed<Row[]>(() => props.items.flatMap((entry): Row[] => {
  if (!('children' in entry)) return [{ kind: 'link', item: entry, sub: false }]
  const children = isOpen(entry) ? entry.children.map(item => ({ kind: 'link' as const, item, sub: true })) : []
  return [{ kind: 'group', group: entry }, ...children]
}))

const NuxtLink = resolveComponent('NuxtLink')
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
      <template v-for="row in rows" :key="row.kind === 'group' ? `group:${row.group.label}` : row.item.to">
        <button
          v-if="row.kind === 'group'"
          type="button"
          class="nav-link nav-group"
          :aria-expanded="isOpen(row.group)"
          @click="toggleGroup(row.group)"
        >
          <span class="nav-link__icon" :class="`nav-link__icon--${row.group.icon}`" aria-hidden="true"></span>
          <span class="nav-link__label">{{ row.group.label }}</span>
          <span class="nav-group__chevron" aria-hidden="true"></span>
        </button>
        <component
          :is="row.item.soon ? 'span' : NuxtLink"
          v-else
          :to="row.item.soon ? undefined : row.item.to"
          class="nav-link"
          :class="{
            'nav-link--sub': row.sub,
            'nav-link--soon': row.item.soon,
            'is-active': !row.item.soon && isActive(row.item)
          }"
          :aria-disabled="row.item.soon || undefined"
          :title="row.item.soon ? `${row.item.label} (segera hadir)` : collapsed ? row.item.label : undefined"
        >
          <span class="nav-link__icon" :class="`nav-link__icon--${row.item.icon}`" aria-hidden="true"></span>
          <span class="nav-link__label">{{ row.item.label }}</span>
        </component>
      </template>
    </nav>

    <div class="sidebar__foot">
      <button
        type="button"
        class="nav-link nav-link--logout"
        :title="collapsed ? 'Keluar' : undefined"
        @click="emit('onLogout')"
      >
        <span class="nav-link__icon nav-link__icon--logout" aria-hidden="true"></span>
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
  padding: var(--space-6) var(--space-4);
  background: var(--color-bg-card);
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
  overflow: hidden;
}

.sidebar__logo {
  flex: none;
}

.sidebar__brand-text {
  font-size: var(--text-base);
  font-weight: var(--font-bold);
  color: var(--color-heading);
  white-space: nowrap;
}

.sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.sidebar__foot {
  margin-top: auto;
}

/* Nav row (also the group header and the logout button): a 16px icon and a label */
.nav-link {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  padding: 10px var(--space-3);
  border: none;
  border-radius: var(--radius-md);
  background: transparent;
  font-family: var(--font-family);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  line-height: normal;
  color: var(--color-text);
  text-decoration: none;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.nav-link:hover {
  background: var(--color-nav-hover, var(--color-bg));
  color: var(--color-heading);
}

.nav-link.is-active {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}

.nav-link:focus-visible,
.sidebar__toggle:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.nav-link__label {
  white-space: nowrap;
}

/* Sub-menu row: indented under its group, smaller text */
.nav-link--sub {
  width: calc(100% - var(--space-10));
  margin-left: var(--space-10);
  padding: 10px;
  font-size: var(--text-xs);
  line-height: 16px;
}

/* The SVG files carry their own fixed color, so they are used as a mask to follow the text color */
.nav-link__icon,
.nav-group__chevron {
  flex: none;
  width: 16px;
  height: 16px;
  background-color: currentColor;
  mask: var(--icon) center / contain no-repeat;
}

.nav-group__chevron {
  --icon: url('~/assets/icons/chevron-down-sm.svg');
  width: 12px;
  height: 12px;
  transition: transform 0.15s ease;
}

.nav-group[aria-expanded='false'] .nav-group__chevron {
  transform: rotate(-90deg);
}

.nav-link__icon--home {
  --icon: url('~/assets/icons/home.svg');
}

.nav-link__icon--users {
  --icon: url('~/assets/icons/users.svg');
}

.nav-link__icon--link {
  --icon: url('~/assets/icons/link.svg');
}

.nav-link__icon--square-chart-bar {
  --icon: url('~/assets/icons/square-chart-bar.svg');
}

.nav-link__icon--person-plus {
  --icon: url('~/assets/icons/person-plus.svg');
}

.nav-link__icon--presensi {
  --icon: url('~/assets/icons/presensi.svg');
}

.nav-link__icon--file-text {
  --icon: url('~/assets/icons/file-text.svg');
}

.nav-link__icon--files {
  --icon: url('~/assets/icons/files.svg');
}

.nav-link__icon--history {
  --icon: url('~/assets/icons/clock-arrow-rotate-left.svg');
}

.nav-link__icon--user {
  --icon: url('~/assets/icons/user-sm.svg');
}

.nav-link__icon--logout {
  --icon: url('~/assets/icons/arrow-right-from-square.svg');
}

/* Not built yet: visible so the menu matches the design, but inert */
.nav-link--soon {
  cursor: default;
  opacity: 0.55;
}

.nav-link--soon:hover {
  background: transparent;
  color: var(--color-text);
}

.nav-link--logout {
  padding: var(--space-4);
  font-weight: var(--font-semibold);
}

.nav-link--logout:hover {
  background: var(--color-error-bg);
  color: var(--color-error);
}

/* Collapse button, half over the sidebar's right edge */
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
  .sidebar {
    visibility: visible;
    transform: none;
  }

  .sidebar__toggle {
    display: flex;
  }

  .sidebar--collapsed {
    width: var(--sidebar-width-collapsed);
    padding-inline: var(--space-3);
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
  }

  /* Collapsed: no group header, its children become plain icon rows */
  .sidebar--collapsed .nav-group {
    display: none;
  }

  .sidebar--collapsed .nav-link {
    justify-content: center;
    width: 100%;
    margin-left: 0;
    padding-inline: 0;
  }

  .sidebar--collapsed .sidebar__toggle-icon {
    transform: rotate(180deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sidebar,
  .sidebar__toggle-icon,
  .nav-link,
  .nav-group__chevron {
    transition: none;
  }
}
</style>
