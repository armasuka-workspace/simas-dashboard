<script setup lang="ts">
/**
 * Super Admin shell: sidebar + header around the page.
 * The page sets its header title with `definePageMeta({ layout: 'super-admin', title: '...' })`.
 */
import type { SidebarItem } from '~/components/dashboard/Sidebar.vue'

const NAV_ITEMS: readonly SidebarItem[] = [
  { to: '/super-admin/dashboard', label: 'Beranda', icon: 'home' },
  { to: '/super-admin/undangan', label: 'Buat Tautan', icon: 'person-plus' }
]

const route = useRoute()
const { logout } = useAuth()
const { user } = useSession()

const collapsed = useState('simas:sidebar-collapsed', () => false)
const mobileOpen = ref(false)

const title = computed(() => String(route.meta.title ?? ''))
const { isDark: dark, toggle: toggleTheme } = useTheme()
const userName = computed(() => user.value?.name || 'Admin SIMAS')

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
      brand="Admin SIMAS"
      :items="NAV_ITEMS"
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
  /* The sidebar floats with a 12px gap around it, so the body clears width + both gaps */
  .shell__body {
    margin-left: calc(var(--sidebar-width) + var(--space-3));
  }

  .shell--collapsed .shell__body {
    margin-left: calc(var(--sidebar-width-collapsed) + var(--space-3));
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
