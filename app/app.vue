<script setup lang="ts">
/**
 * App Root Component
 */
useHead({
  titleTemplate: (titleChunk) => {
    return titleChunk ? `${titleChunk} | SIMAS` : 'SIMAS - Sistem Informasi Akademik Sekolah'
  }
})
</script>

<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtPage />
  </div>
</template>
