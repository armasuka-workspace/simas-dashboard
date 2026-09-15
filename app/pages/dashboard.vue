<script setup lang="ts">
/**
 * Dashboard Page
 * Main dashboard after successful login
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
            src="~/assets/icons/graduation-cap.svg"
            alt="SIMAS Logo"
            class="header-logo"
          />
          <span class="header-title">SIMAS</span>
        </div>

        <!-- User Info & Logout -->
        <div class="header-actions">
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
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">Selamat datang di SIMAS!</p>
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
  width: 32px;
  height: 32px;
}

.header-title {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--color-heading);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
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
}
</style>
