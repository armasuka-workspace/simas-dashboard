<script setup lang="ts">
/**
 * Super Admin - Proses Pendaftaran: the Tracking & Verifikasi Akun Sekolah table.
 * The eye button opens one school's review (/super-admin/sekolah/<id>).
 */
definePageMeta({ layout: 'dashboard', title: 'Proses Pendaftaran' })
useHead({ title: 'Proses Pendaftaran' })
</script>

<template>
  <DashboardSchoolTracking />
</template>
