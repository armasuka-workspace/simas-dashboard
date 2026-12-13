<script setup lang="ts">
import favicon from '~/assets/images/green-logo.svg'

/**
 * App Root Component
 */
useHead({
  link: [{ rel: 'icon', type: 'image/svg+xml', href: favicon }],
  titleTemplate: (titleChunk) => {
    return titleChunk ? `${titleChunk} | SIMAS` : 'SIMAS - Sistem Informasi Akademik Sekolah'
  }
})
</script>

<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
