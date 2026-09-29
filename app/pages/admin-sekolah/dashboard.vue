<script setup lang="ts">
/**
 * Admin Sekolah Dashboard Page
 * Placeholder for testing - only displays title
 */
definePageMeta({
  middleware: ['auth']
})

const { logout, getUser } = useAuth()
const user = getUser()
</script>

<template>
  <div class="dashboard-page">
    <!-- Header -->
    <header class="dashboard-header">
      <div class="header-content">
        <!-- Logo -->
        <div class="header-brand">
          <img
            src="~/assets/images/Logo.png"
            alt="SIMAS Logo"
            class="header-logo"
          />
        </div>

        <!-- User Info & Logout -->
        <div class="header-actions">
          <span class="user-role">Admin Sekolah</span>
          <span class="user-name">{{ user?.name || 'User' }}</span>
          <UiButton
            variant="primary"
            size="sm"
            @click="logout"
          >
            Logout
          </UiButton>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="dashboard-main">
      <div class="dashboard-content">
        <h1 class="page-title">Dashboard Admin Sekolah</h1>
        <p class="page-subtitle">Halaman ini untuk testing - konten akan ditambahkan nanti</p>
        <p class="user-info">Logged in as: {{ user?.email || 'Unknown' }}</p>
      </div>
    </main>
  </div>
</template>

<style scoped>
.dashboard-page {
  min-height: 100vh;
  background-color: var(--color-bg);
}

.dashboard-header {
  background: var(--color-bg-card);
  border-bottom: 1px solid var(--color-border);
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 16px 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-brand {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-logo {
  height: 24px;
  width: auto;
  object-fit: contain;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-role {
  font-size: 12px;
  font-weight: 600;
  padding: 4px 12px;
  background: var(--color-primary);
  color: white;
  border-radius: var(--radius-full);
}

.user-name {
  font-size: var(--text-sm);
  color: var(--color-text);
}

.dashboard-main {
  max-width: 1400px;
  margin: 0 auto;
  padding: 32px;
}

.dashboard-content {
  text-align: center;
  padding: 64px 0;
}

.page-title {
  font-size: var(--text-3xl);
  font-weight: var(--font-bold);
  color: var(--color-heading);
  margin-bottom: 8px;
}

.page-subtitle {
  font-size: var(--text-base);
  color: var(--color-text);
  margin-bottom: 16px;
}

.user-info {
  font-size: var(--text-sm);
  color: var(--color-text-light);
}
</style>
