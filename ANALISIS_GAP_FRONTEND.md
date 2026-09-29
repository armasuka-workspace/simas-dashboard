# Analisis Gap: BE Docs vs PRD vs Frontend SIMAS Dashboard

> Dokumen ini merangkum perbandingan antara Backend Documentation, PRD, dan implementasi Frontend saat ini.
> Tanggal: September 2026

---

## Ringkasan Eksekutif

Frontend SIMAS Dashboard saat ini memiliki **ketidaksesuaian kritis** dengan Backend Documentation dan PRD. Perlu perbaikan pada authentication flow, role management, dan penambahan fitur-fitur baru untuk 3 role: Super Admin, Admin Sekolah, dan Guru.

---

## 1. Perbandingan Role & Endpoint Login

| Role | PRD | BE Docs | FE Saat Ini | Status |
|------|-----|---------|-------------|--------|
| **Super Admin** | Email + Password | `POST /auth/pusat/login` | Tidak ada | **Perlu dibuat** |
| **Admin Sekolah** | Email Sekolah + Password | `POST /auth/internal/login` | `/auth/login/admin` (salah) | **Perbaiki endpoint** |
| **Guru** | NIP/NUPTK + Password | `POST /auth/internal/login` | `/auth/login/guru` (salah) | **Perbaiki endpoint** |
| **Orang Tua** | WhatsApp/Email + Password / Google OAuth | Mobile API | Bukan scope | — |

### Masalah Utama

1. **Endpoint Salah**: Frontend menggunakan endpoint yang tidak ada di BE (`/auth/login/guru`, `/auth/login/admin`)
2. **Role Naming Salah**: Frontend pakai `'guru' | 'admin'`, seharusnya `'super_admin' | 'admin_sekolah' | 'tenaga_pendidik'`
3. **Field Login Guru**: PRD bilang pakai NIP/NUPTK, BE Docs bilang pakai email — **perlu konfirmasi**

---

## 2. Fitur yang Sudah Ada (Frontend)

| Fitur | Status | Catatan |
|-------|--------|---------|
| Login page (2 role) | Ada | Endpoint & field salah |
| Role switcher UI | Ada | Hanya 2 role, perlu 3 |
| Auth middleware | Ada | Basic token check |
| Dashboard placeholder | Ada | Kosong, belum role-specific |
| useAuth composable | Ada | Perlu refactor besar |
| UI Components | Ada | Button, Input, Toast, Badge, Checkbox |
| Design system | Ada | CSS variables lengkap |

---

## 3. Fitur yang Harus Dibuat

### Phase 1: Authentication Fix (Prioritas Tertinggi)

| Task | File | Deskripsi |
|------|------|-----------|
| 1.1 Perbaiki `UserRole` | `useAuth.ts` | `'super_admin' \| 'admin_sekolah' \| 'tenaga_pendidik'` |
| 1.2 Perbaiki endpoint login | `useAuth.ts` | Gunakan `/auth/pusat/login` & `/auth/internal/login` |
| 1.3 Tambah role switcher Super Admin | `RoleSwitcher.vue` | 3 tab: Super Admin, Admin Sekolah, Guru |
| 1.4 Handle force update password | `useAuth.ts` | Response 202 → redirect ke change password |
| 1.5 Buat halaman change password | `auth/update-password.vue` | Form old/new/confirm password |

### Phase 2: Super Admin Features

| Task | Endpoint | Deskripsi |
|------|----------|-----------|
| 2.1 Dashboard Super Admin | — | List sekolah menunggu verifikasi |
| 2.2 List Sekolah | `GET /api/v1/sekolah` | Filter by status, jenjang, search |
| 2.3 Detail Sekolah | `GET /api/v1/sekolah/{id}` | View detail + dokumen |
| 2.4 Verifikasi Sekolah | `PUT /api/v1/sekolah/{id}/verifikasi` | Approve/reject + catatan |
| 2.5 Presigned URL Dokumen | `GET /api/v1/sekolah/{id}/dokumen-legalitas` | Preview/download PDF |
| 2.6 Register Admin Sekolah | `POST /api/v1/admin/register-admin-sekolah` | Form email + nama |
| 2.7 Register Tenaga Pendidik | `POST /api/v1/admin/register-tenaga-pendidik` | Form email + nama |
| 2.8 Verifikasi KYC | `PUT /api/v1/admin/kyc/{id}/verifikasi` | Approve/reject KYC wali murid |
| 2.9 Verifikasi Siswa Data | `PUT /api/v1/admin/siswa/{id}/verifikasi` | Approve/reject data siswa |

### Phase 3: Admin Sekolah Features

| Task | Endpoint | Deskripsi |
|------|----------|-----------|
| 3.1 Dashboard Admin Sekolah | — | Overview sekolah |
| 3.2 Register Guru | `POST /api/v1/sekolah/saya/register-tenaga-pendidik` | Form data guru lengkap |
| 3.3 Manajemen Guru | `GET/PUT/DELETE /api/v1/sekolah/saya/pendidik` | List, edit, nonaktifkan |
| 3.4 Detail Guru | `GET /api/v1/sekolah/saya/pendidik/{id}` | View profil guru |
| 3.5 Manajemen Jadwal | `GET/POST/PUT/DELETE /api/v1/sekolah/saya/jadwal` | CRUD jadwal mengajar |
| 3.6 Assign Wali Kelas | `PUT /api/v1/sekolah/saya/pendidik/{id}/wali-kelas` | Set guru sebagai wali kelas |

### Phase 4: Guru (Tenaga Pendidik) Features

| Task | Endpoint | Deskripsi |
|------|----------|-----------|
| 4.1 Dashboard Guru | — | Jadwal hari ini |
| 4.2 Profil Guru | `GET /api/v1/pendidik/saya` | View/edit profil |
| 4.3 Jadwal Mengajar | `GET /api/v1/pendidik/saya/jadwal` | List jadwal seminggu |
| 4.4 Update Profil | `PUT /api/v1/pendidik/saya` | Edit data diri |

---

## 4. Struktur Data & Response

### Login Response (Internal)

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2g...",
  "expires_in": 3600,
  "user": {
    "id": "uuid",
    "email": "user@sekolah.id",
    "name": "Nama User",
    "role": "admin_sekolah" | "tenaga_pendidik",
    "sekolah_id": "uuid"
  }
}
```

### Force Update Password Response (202)

```json
{
  "message": "Password perlu diperbarui",
  "temp_token": "temporary_token",
  "redirect_to": "/auth/update-password"
}
```

---

## 5. Pertanyaan yang Perlu Konfirmasi

| No | Pertanyaan | Dampak | Prioritas |
|----|-----------|--------|-----------|
| 1 | Guru login pakai NIP/NUPTK atau Email? PRD bilang NIP/NUPTK, BE Docs bilang email. | Field form login & validasi | **Tinggi** |
| 2 | Siapa yang bisa register Super Admin pertama kali? | Seeding/manual/database? | **Tinggi** |
| 3 | Admin Sekolah registrasi sendiri atau selalu dibuatkan Super Admin? | Flow registrasi sekolah | **Sedang** |
| 4 | Bagaimana struktur response `/auth/internal/login`? Perlu tahu field `role` untuk redirect. | Logic redirect setelah login | **Tinggi** |
| 5 | Apakah perlu fitur "Lupa Password" untuk semua role? | Tambahan halaman & flow | **Sedang** |
| 6 | Bagaimana handling refresh token? Auto-refresh atau manual? | Auth middleware & interceptor | **Sedang** |

---

## 6. Rekomendasi Teknis

### 6.1 Perbaikan Segera (Breaking Changes)

```typescript
// useAuth.ts - Perbaikan UserRole
export type UserRole = 'super_admin' | 'admin_sekolah' | 'tenaga_pendidik'

// Endpoint mapping
const endpoints = {
  super_admin: '/auth/pusat/login',
  admin_sekolah: '/auth/internal/login',
  tenaga_pendidik: '/auth/internal/login'
}
```

### 6.2 Struktur Folder yang Disarankan

```
app/
├── pages/
│   ├── auth/
│   │   ├── login.vue              # Login 3 role
│   │   ├── update-password.vue    # Force change password
│   │   └── forgot-password.vue    # Reset password (future)
│   ├── super-admin/
│   │   ├── dashboard.vue
│   │   ├── sekolah/
│   │   │   ├── index.vue          # List sekolah
│   │   │   └── [id].vue           # Detail & verifikasi
│   │   ├── admin-sekolah/
│   │   │   └── create.vue         # Register admin
│   │   └── tenaga-pendidik/
│   │       └── create.vue         # Register guru
│   ├── admin-sekolah/
│   │   ├── dashboard.vue
│   │   ├── guru/
│   │   │   ├── index.vue          # List guru
│   │   │   ├── create.vue         # Register guru
│   │   │   └── [id].vue           # Detail & edit
│   │   └── jadwal/
│   │       ├── index.vue          # List jadwal
│   │       └── create.vue         # Tambah jadwal
│   └── guru/
│       ├── dashboard.vue
│       ├── profil.vue
│       └── jadwal.vue
├── composables/
│   ├── useAuth.ts                 # Auth logic
│   ├── useSuperAdmin.ts           # Super admin features
│   ├── useAdminSekolah.ts         # Admin sekolah features
│   └── useGuru.ts                 # Guru features
└── middleware/
    ├── auth.ts                    # Base auth
    ├── super-admin.ts             # Super admin only
    ├── admin-sekolah.ts           # Admin sekolah only
    └── guru.ts                    # Guru only
```

### 6.3 Middleware Strategy

```typescript
// middleware/super-admin.ts
export default defineNuxtRouteMiddleware((to) => {
  const { user } = useAuth()
  if (user.value?.role !== 'super_admin') {
    return navigateTo('/dashboard')
  }
})
```

---

## 7. Timeline Estimasi

| Phase | Fitur | Estimasi | Dependensi |
|-------|-------|----------|------------|
| Phase 1 | Authentication Fix | 2-3 hari | Konfirmasi field login Guru |
| Phase 2 | Super Admin Features | 5-7 hari | Phase 1 selesai |
| Phase 3 | Admin Sekolah Features | 5-7 hari | Phase 1 selesai |
| Phase 4 | Guru Features | 3-5 hari | Phase 1 selesai |

**Total estimasi: 15-22 hari kerja**

---

## 8. Checklist Implementasi

### Pre-Development
- [ ] Konfirmasi field login Guru (NIP vs Email) ke tim BE
- [ ] Konfirmasi flow registrasi Super Admin pertama kali
- [ ] Konfirmasi struktur response login (field role)
- [ ] Setup environment variables untuk API endpoints

### Phase 1: Authentication
- [ ] Update `UserRole` type
- [ ] Update endpoint constants
- [ ] Refactor `useAuth.ts`
- [ ] Update `RoleSwitcher.vue` (3 role)
- [ ] Update `login.vue` (3 role)
- [ ] Buat `update-password.vue`
- [ ] Handle 202 ForceUpdateResponse
- [ ] Update auth middleware
- [ ] Testing login semua role

### Phase 2: Super Admin
- [ ] Buat layout & dashboard Super Admin
- [ ] Implement list sekolah dengan filter
- [ ] Implement detail sekolah + preview dokumen
- [ ] Implement verifikasi sekolah (approve/reject)
- [ ] Implement register admin sekolah
- [ ] Implement register tenaga pendidik
- [ ] Implement verifikasi KYC & siswa data

### Phase 3: Admin Sekolah
- [ ] Buat layout & dashboard Admin Sekolah
- [ ] Implement register guru (form lengkap sesuai PRD)
- [ ] Implement list, edit, delete guru
- [ ] Implement assign wali kelas
- [ ] Implement CRUD jadwal mengajar

### Phase 4: Guru
- [ ] Buat layout & dashboard Guru
- [ ] Implement profil guru
- [ ] Implement jadwal mengajar

---

*Dokumen ini dibuat berdasarkan analisis BE Documentation, PRD, dan codebase Frontend SIMAS Dashboard per September 2026.*
