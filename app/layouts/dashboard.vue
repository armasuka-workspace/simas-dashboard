<script setup lang="ts">
/**
 * Dashboard shell (Super Admin and Admin Sekolah): sidebar + header around the page.
 * The page sets its header title with `definePageMeta({ layout: 'dashboard', title: '...' })`.
 * The menu follows the area of the URL; only the Super Admin area has the light/dark switch.
 */
import type { SidebarEntry } from '~/components/dashboard/Sidebar.vue'

interface ShellArea {
  brand: string
  items: readonly SidebarEntry[]
  /** Fallback when the session has no name */
  userName: string
  themed: boolean
}

const SUPER_ADMIN: ShellArea = {
  brand: 'Admin SIMAS',
  userName: 'Admin SIMAS',
  themed: true,
  // Figma "Sidebar-full-admin-simas". Menus marked `soon` have no page yet.
  items: [
    { to: '/super-admin/dashboard', label: 'Beranda', icon: 'home' },
    {
      label: 'Manajemen Sekolah',
      icon: 'users',
      children: [
        { to: '/super-admin/undangan', label: 'Buat Tautan', icon: 'link' },
        // Also active on one school's review (/super-admin/sekolah/<id>), opened from its tracking table
        { to: '/super-admin/pendaftaran', label: 'Proses Pendaftaran', icon: 'square-chart-bar', activeFor: ['/super-admin/sekolah/'] }
      ]
    },
    { to: '/super-admin/log-aktivitas', label: 'Log Aktivitas', icon: 'history', soon: true },
    { to: '/super-admin/pengguna-aktif', label: 'Pengguna Aktif', icon: 'person-plus', soon: true },
    { to: '/super-admin/akun', label: 'Akun', icon: 'user', soon: true }
  ]
}

// Figma "Sidebar-full-admin-sekolah". Menus marked `soon` have no page yet.
const ADMIN_SEKOLAH: ShellArea = {
  brand: 'Admin Sekolah',
  userName: 'Admin Sekolah',
  themed: false,
  items: [
    { to: '/admin-sekolah/dashboard', label: 'Beranda', icon: 'home' },
    { to: '/admin-sekolah/presensi', label: 'Presensi', icon: 'presensi', soon: true },
    { to: '/admin-sekolah/pengguna', label: 'Manajemen Pengguna', icon: 'users', soon: true },
    { to: '/admin-sekolah/akademik', label: 'Akademik', icon: 'file-text', soon: true },
    { to: '/admin-sekolah/tugas', label: 'Tugas SIMAS', icon: 'files', soon: true },
    { to: '/admin-sekolah/log-aktivitas', label: 'Log Aktivitas', icon: 'history', soon: true },
    { to: '/admin-sekolah/akun', label: 'Akun', icon: 'user' }
  ]
}

const route = useRoute()
const { logout } = useAuth()
const { user } = useSession()

const area = computed(() => (route.path.startsWith('/admin-sekolah') ? ADMIN_SEKOLAH : SUPER_ADMIN))

const collapsed = useState('simas:sidebar-collapsed', () => false)
const mobileOpen = ref(false)

const title = computed(() => String(route.meta.title ?? ''))
const theme = useTheme()
const dark = computed(() => area.value.themed && theme.isDark.value)
const toggleTheme = theme.toggle
const userName = computed(() => user.value?.name || area.value.userName)

// The drawer closes after navigating, on Escape, and when the viewport grows past the drawer breakpoint.
watch(() => route.fullPath, () => { mobileOpen.value = false })

// Focus moves into the drawer when it opens and back to what opened it (the hamburger) when it closes.
// While it is open the rest of the page is inert, so Tab stays inside the drawer.
let returnFocus: HTMLElement | null = null
// flush 'post': runs after the DOM update, so the drawer is visible and the body no longer inert when focus moves
watch(mobileOpen, (open) => {
  if (open) {
    returnFocus = document.activeElement as HTMLElement | null
    document.querySelector<HTMLElement>('#dashboard-sidebar a')?.focus()
  } else {
    returnFocus?.focus()
    returnFocus = null
  }
}, { flush: 'post' })

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') mobileOpen.value = false
}
const desktop = import.meta.client ? window.matchMedia('(min-width: 1024px)') : null
const onDesktop = (event: MediaQueryListEvent) => {
  if (event.matches) mobileOpen.value = false
}
onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  desktop?.addEventListener('change', onDesktop)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  desktop?.removeEventListener('change', onDesktop)
})
</script>

<template>
  <div class="shell" :class="{ 'shell--collapsed': collapsed, 'theme-dark': dark }">
    <DashboardSidebar
      :brand="area.brand"
      :items="area.items"
      :collapsed="collapsed"
      :mobile-open="mobileOpen"
      @on-toggle="collapsed = !collapsed"
      @on-logout="logout"
    />
    <div v-if="mobileOpen" class="shell__backdrop" aria-hidden="true" @click="mobileOpen = false"></div>

    <div class="shell__body" :inert="mobileOpen || undefined">
      <DashboardHeader
        :title="title"
        :user-name="userName"
        :dark="dark"
        :theme-toggle="area.themed"
        :menu-open="mobileOpen"
        @on-menu="mobileOpen = true"
        @on-toggle-theme="toggleTheme"
      />
      <main class="shell__content">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
/* Both themes' tokens live in assets/css/variables.css (:root and .theme-dark) */
.shell {
  min-height: 100vh;
  background: var(--color-bg);
}

.shell__body {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  min-width: 0;
  transition: margin-left 0.2s ease;
}

.shell__content {
  flex: 1;
  width: 100%;
  max-width: 1480px;
  margin: 0 auto;
  padding: var(--space-4) var(--space-4) var(--space-10);
}

.shell__backdrop {
  position: fixed;
  inset: 0;
  z-index: 25;
  background: var(--color-overlay);
}

@media (min-width: 1024px) {
  .shell__body {
    margin-left: var(--sidebar-width);
  }

  .shell--collapsed .shell__body {
    margin-left: var(--sidebar-width-collapsed);
  }

  .shell__backdrop {
    display: none;
  }

  .shell__content {
    padding: var(--space-4) var(--space-6) var(--space-8);
  }
}

@media (prefers-reduced-motion: reduce) {
  .shell__body {
    transition: none;
  }
}
</style>
