<script setup lang="ts">
/**
 * Home Page
 * Redirects authenticated users to dashboard, others to login
 */
definePageMeta({
  middleware: ['auth']
})

const { isAuthenticated } = useAuth()

// Redirect logic handled by middleware
// This page serves as an initial route that redirects
</script>

<template>
  <div class="loading-page">
    <div class="loading-spinner" />
    <p>Memuat...</p>
  </div>
</template>

<style scoped>
.loading-page {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  background-color: var(--color-bg);
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.loading-page p {
  font-size: var(--text-sm);
  color: var(--color-text);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
