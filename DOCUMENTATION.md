# SIMAS Dashboard — Dokumentasi

Progres, cakupan, dan catatan perubahan dashboard web. Untuk standar penulisan kode dan design token, lihat panduan kode internal.

| Dokumen | Tujuan |
|---------|--------|
| `docs/prd/PRD_Registrasi_Login.md`, `docs/prd/PRD_Admin_SIMAS.md` | Kebutuhan produk (sumber kebenaran untuk perilaku): registrasi/login semua role, dan modul Admin SIMAS |
| `docs/api/SIMAS_API_Contract.md` | Kontrak API backend, sumber kebenaran saat ini (draf, belum diverifikasi terhadap backend yang berjalan; sebelumnya `SIMAS_API_Contract_Organized_v2.md`) |
| `docs/architecture/API_Architecture.md` | Arsitektur API frontend yang disetujui (klien, sesi, refresh, service, error, guard, unggah file, tes), status implementasi Fase 1, dan daftar spesifikasi backend yang belum ada |
| `DOCUMENTATION.md` (file ini) | Status terhadap PRD, cakupan, catatan perubahan |

Terakhir diperbarui: 2026-12-02.

> Status berasal dari tinjauan kode, `bun run typecheck`, dan pengecekan unit pada aturan validasi.
> Alur-alur ini **belum diuji end-to-end terhadap backend**.

---

## 1. Cakupan

**Dalam cakupan (web):** Super Admin, Admin Sekolah, Guru / Wali Kelas.

**Di luar cakupan proyek ini:**
- **Landing page** dan langkah-langkah yang bergantung padanya (PRD 3.1 langkah 1-4: landing page, info pembayaran manual, meminta tautan lewat WhatsApp).
- **Orang Tua / Wali** (PRD 3.3-3.5, 4.3, 5.3-5.4): aplikasi mobile.

---

## 2. Status terhadap PRD

### Selesai

| PRD | Fitur | Lokasi |
|-----|-------|--------|
| 3.7 / FR-73 / 5.7 | Login Super Admin (email + password), halaman terpisah | `auth/login-super-admin.vue`, `useAuth` |
| 3.2 / FR-08 / 5.2 | Login Admin Sekolah (email + password) | `auth/login.vue`, `useAuth` |
| 3.6 / FR-58 / 5.6 | Login Guru dengan NIP (18 digit) atau NUPTK (16 digit) | `auth/login.vue`, `useAuth.validate` |
| API 6.4 | Wajib ganti password saat login pertama (HTTP 202 + temp token); aturan 8-16 karakter, huruf besar, huruf kecil, angka, simbol `!@#$%&*` | `auth/update-password.vue` |
| FR-59 | Header Guru menampilkan nama setelah login | `guru/dashboard.vue` |
| 3.1 langkah 5 / FR-74 | Super Admin membuat undangan sekolah, tautan yang dapat disalin `/register-sekolah?token=…` | `super-admin/dashboard.vue`, `useSekolahInvitation` |
| 3.1 langkah 6-7 / 5.1 | Sekolah mendaftar dari undangan: nama, WhatsApp (08xx 10-13 digit atau +62), email, password (8-16, kompleksitas) | `register-sekolah/index.vue`, `useInvitation` |
| 3.1 langkah 8 / FR-28 | OTP email (6 alfanumerik), hitung mundur 3 menit, kirim ulang setelah 60 dtk; sesi disimpan setelah berhasil | `useOtp` |
| - | Redirect berbasis role + guard route global (role salah diarahkan ke dashboard miliknya) | `middleware/route-guard.global.ts`, `api/core/route-policy.ts` |

### Belum selesai

| PRD | Fitur | Catatan |
|-----|-------|---------|
| 3.1 langkah 9-10 / FR-02, FR-03 | **Form pengajuan data sekolah**: NPSN (8 digit, unik), jenjang, koordinat + peta, alamat, jumlah siswa/guru, foto gedung, logo (JPG/PNG maks 3MB), checkbox S&K | API 7.4. Setelah OTP pengguna diarahkan ke `/admin-sekolah/dashboard`; PRD menyebut form ini. **Fitur berikutnya yang akan dibangun.** |
| 3.1 langkah 11 / FR-05 | Unggah dokumen legalitas (Akta, NIB 13 digit, SKPS, Izin Operasional; PDF maks 3MB; checkbox legal) | API 7.8 |
| 3.1 langkah 12-13 / FR-04 | Sekolah melihat status (Menunggu / Diverifikasi / Dikembalikan), merevisi dan mengajukan ulang | API 7.11-7.13 |
| FR-04 | Super Admin: daftar sekolah, detail + dokumen, verifikasi / kembalikan | Kartu "Fitur Lainnya" di dashboard masih placeholder |
| FR-06 / FR-09 | Dashboard Admin Sekolah; menu Akun dengan profil sekolah (nama, domisili, email, NPSN) | Dashboard masih placeholder |
| 3.6 A / 5.5 | Admin Sekolah mendaftarkan Guru / Wali Kelas (daftar field lengkap, mata pelajaran, kelas, foto) | |
| 3.6 B langkah 4 | Guru lupa password (NIP → OTP → password baru) | Tautan "Lupa kata sandi?" masih `href="#"`; halaman `/auth/forgot-password` belum ada |
| 3.6 langkah 6 | Fitur dashboard Guru (Beranda, Presensi, Rekap, Tugas, Log aktivitas, Akun) | Dashboard masih placeholder |
| FR-58 | Guru mengubah password dari menu Akun | |
| FR-74 | Super Admin mendaftarkan sekolah langsung (selain lewat undangan) | Baru ada alur undangan |
| FR-26 (Could) | Pengecek nomor WhatsApp aktif | Menunggu keputusan anggaran (PRD bagian 6, Q5) |

---

## 3. Masalah yang Diketahui (tidak terkait PRD)

1. **Ikon `login.vue`:** `:src="cond ? '~/assets/..' : '..'"` (ikon mata, ~baris 204, 297) tidak ter-resolve. Import ikon di `<script setup>` seperti yang dilakukan `register-sekolah`.
2. ~~**`nuxt.config.ts:91`**~~ **Diperbaiki 2026-12-02 (Fase 0):** `vite.vue.template.transformAssetUrls.include` bukan opsi yang valid (Vue membacanya sebagai peta tag yang mengharapkan `string[]`), jadi tidak berpengaruh apa pun; dihapus. Gambar statis `~/assets` tetap ter-resolve (dicek pada server hasil build). Vue/Nuxt meresolusinya secara default.
3. ~~**Daftar route publik:** `middleware/auth.ts` mencantumkan `/auth/forgot-password`, yang belum ada.~~ **Diperbaiki 2026-12-02 (Fase 1):** `middleware/auth.ts` dihapus; `ROUTE_POLICY` tidak memuat route yang tidak ada.
4. ~~**Penanganan API duplikat:** tiap composable merakit `${apiBaseUrl}/api/v1/...` secara manual.~~ **Diperbaiki 2026-12-02 (Fase 1):** semua panggilan HTTP lewat klien API dan service di `app/api/`; ESLint melarang `$fetch` di luar `app/api/**`.
5. ~~**Belum ada tes**~~ **Fase 0 menambahkan 54 tes unit** untuk validasi/state, dan **Fase 1 menambah 248 tes** (total 304): jalur jaringan semua composable (dengan `$fetch` palsu), klien API, error, manifest vs kontrak, service, `useSession`, dan kebijakan route. Masih belum diuji: halaman dan komponen, guard global lewat navigasi nyata, dan semua alur terhadap backend sungguhan.
6. ~~**`bun run lint` gagal**~~ **Diperbaiki 2026-12-02 (Fase 0):** `@nuxt/eslint` + `eslint.config.mjs` flat. Saat ini **0 error, 14 warning** (lihat bagian 5A).
7. ~~**`bun run typecheck` tidak bisa berjalan**~~ **Diperbaiki 2026-12-02 (Fase 0):** `vue-tsc` ditambahkan kembali sebagai devDependency; `nuxt typecheck` lulus dengan 0 error (mencakup `app/`, `server/`, `shared/`, dan `test/nuxt/`).
8. **Nuxt DevTools dinonaktifkan** (`devtools.enabled: false`) sejak upgrade 4.7.1; DevTools tidak lagi dibundel dengan Nuxt. Evaluasi dan tambahkan `@nuxt/devtools` sebagai devDependency secara terpisah.
9. **Peringatan dev baru:** `The css.devSourcemap option is deprecated. Please use dev.sourcemap.css instead.` (Vite 8.4, juga tercetak saat build). Berasal dari tooling (plugin Nuxt / Vite), bukan dari konfigurasi repo ini; tidak berbahaya.

### Audit kesiapan produksi (2026-12-01)

> Deployment bukan tujuan saat ini; tabel ini disimpan untuk nanti. Lihat bagian 5 untuk kesiapan pengembangan.

Item prioritas tinggi sudah diperbaiki (dicoret). Item lain di bawah masih terbuka.

`bun run build` lulus (output 25 MB). Seluruh path aset ter-resolve dengan huruf besar-kecil yang tepat (aman untuk Linux). Masalah yang ditemukan:

| Tingkat | Masalah | Perbaikan |
|---------|---------|-----------|
| ~~Tinggi~~ | ~~Dockerfile tidak bisa build (`npm ci`, tanpa package-lock)~~ | **Diperbaiki 2026-12-01** — instalasi Bun + Node 22 (lihat catatan perubahan) |
| ~~Tinggi~~ | ~~Route `/health` tidak ada~~ | **Diperbaiki 2026-12-01, hilang, dipulihkan 2026-12-01** — versi pertama tidak pernah di-commit dan hilang dari working tree; dibuat ulang sebagai `server/routes/health.get.ts` (masih belum di-commit, mohon di-commit) |
| ~~Tinggi~~ | ~~Base URL API memakai akhiran `/api/v1` di `.env.example`, compose, dokumen~~ | **Diperbaiki 2026-12-01** — hanya host, mis. `http://localhost:8080` |
| ~~Tinggi~~ | ~~`cloudflared.exe` dilacak git~~ | **Diperbaiki 2026-12-01** — tidak dilacak lagi + diabaikan (masih ada di riwayat git) |
| ~~Sedang~~ | ~~Compose meneruskan URL internal Docker ke browser~~ | **Diperbaiki 2026-12-01** — default `http://localhost:8080`, ditimpa dengan `NUXT_PUBLIC_API_BASE_URL` |
| Sedang | Token (access + refresh) disimpan di `localStorage`/`sessionStorage`, terbaca oleh XSS apa pun | Dapat diterima untuk saat ini; pertimbangkan cookie httpOnly lewat proxy server Nuxt nanti |
| Sedang | `@nuxt/ui`, `@nuxt/image`, `@nuxt/scripts` terpasang dan dimuat sebagai modul tetapi tidak dipakai di komponen mana pun | Hapus modul/dependensi yang tidak dipakai (build lebih kecil, update lebih sedikit) |
| Rendah | `npm run lint` ada tetapi tidak ada konfigurasi ESLint; `typeCheck: false` di `nuxt.config.ts` | Tambahkan `eslint.config.mjs`; jalankan `bun run typecheck` di CI |
| Rendah | `graduation-cap.svg` dan `info-circle.svg` belum dipakai (didokumentasikan di panduan kode internal, dipertahankan); `hero-bg.png` berukuran 652 KB (bisa jadi WebP); modul `@nuxt/ui`, `@nuxt/image`, `@nuxt/scripts` dimuat tetapi belum dipakai kode aplikasi (menghapusnya perlu uji visual karena `@nuxt/ui` menyuntikkan CSS global) | Pakai atau hapus; konversi gambar; uji visual |
| Rendah | `.env` berisi `NUXT_PUBLIC_API_BASE_URL= http://…` (spasi di depan) dengan IP LAN yang ditulis keras; font dimuat dari CDN Google Fonts | Rapikan `.env`; host font sendiri jika privasi/offline penting |

## 4. Pertanyaan PRD Terbuka yang Menghambat Pekerjaan

Dari PRD bagian 6: Q3-Q4 (model pembayaran / langganan) menghambat langkah pembayaran; Q5 (pengecek WhatsApp); Q7 (apakah OTP registrasi sama dengan mekanisme OTP lupa password?).

---

## 5. Audit Kesiapan Pengembangan (2026-12-01)

Tujuan: kemudahan pemeliharaan frontend jangka panjang (deployment **bukan** tujuan saat ini; item Docker di atas disimpan tetapi sekunder). Berdasarkan pemeriksaan kode: 7.239 baris di `app/` + `server/`, 8 titik panggilan `$fetch`, 4 composable, 6 komponen UI, 7 halaman. Tidak ada kode yang diubah untuk audit ini.

**Sudah sehat:** TS strict dengan hanya 3 `any` dan 1 `console`; 399 pemakaian `var(--token)`; composable kecil dan bertipe; penamaan konsisten; `bun run build` lulus; typecheck hanya punya satu error (`nuxt.config.ts:91`); alur login / undangan / OTP berjalan.

### Kritis (akan menimbulkan masalah saat fitur bertambah)

| # | Masalah (bukti) | Rekomendasi |
|---|-----------------|-------------|
| C1 | **Tidak ada refresh token atau penanganan kedaluwarsa.** `refresh_token` dan `expires_in` disimpan tetapi tidak pernah dipakai; access token berlaku 1 jam (dokumen API bagian 12); 401 hanya ditangani di dalam composable login dan undangan; middleware hanya memeriksa bahwa *sebuah* token ada. Logout tidak memanggil `POST /auth/logout` (revoke). Setelah 1 jam setiap panggilan terautentikasi gagal dengan error mentah. | Implementasikan refresh (`POST /auth/refresh` dengan `refresh_token`) di dalam klien API (C2): pada 401 refresh sekali lalu ulangi, jika gagal logout. Panggil `/auth/logout` saat logout. |
| C2 | **Tidak ada klien API terpusat.** 8 panggilan `$fetch` masing-masing merakit `${apiBaseUrl}/api/v1/...`, header, dan pemetaan error secara manual; hanya `useSekolahInvitation` yang mengirim token Bearer. Analisis gap mencantumkan ~25 endpoint lagi (Fase 2-3). | Buat `useApi()` (atau `$fetch.create`): base URL, Bearer, refresh (C1), `ApiError { code, message, status }` bertipe. Migrasikan composable satu per satu. **Lakukan ini sebelum membangun endpoint lain.** |
| C3 | **Tidak ada otorisasi role di UI, dan guard yang tidak terpakai.** Setiap dashboard hanya memakai `middleware: ['auth']`, sehingga pengguna yang login mana pun bisa membuka `/super-admin/dashboard`. `requireRole()` diekspor dari `middleware/auth.ts` tetapi tidak pernah didaftarkan atau dipakai (helper di dalam file middleware tidak melakukan apa-apa). Middleware hanya berjalan di klien, sehingga SSR merender HTML terlindungi sebelum klien mengalihkan. | Tambahkan middleware `role.ts` yang membaca `meta.roles`; pakai `definePageMeta({ middleware: ['auth', 'role'], roles: [...] })`. Putuskan SSR vs SPA: seluruh aplikasi berada di balik login, sehingga `ssr: false` menghilangkan kedipan dan penjagaan storage. Backend tetap menegakkan otorisasi yang sebenarnya. |
| C4 | **Tidak ada gerbang kualitas.** `bun run lint` gagal (ESLint 10 terpasang tanpa `eslint.config.*`; `@nuxt/eslint` tidak ada di `modules`). `typeCheck: false`; `vue-tsc` dan `eslint` tidak dideklarasikan di `devDependencies` (hanya transitif). Nol tes. | Tambahkan `eslint.config.mjs` (`withNuxt()`), deklarasikan `eslint` / `vue-tsc` / `vitest`, perbaiki 1 error TS, jalankan `lint` + `typecheck` + `test` sebelum setiap commit/PR. |

### Penting (membuat basis kode mudah dipelihara)

| # | Masalah (bukti) | Rekomendasi |
|---|-----------------|-------------|
| I1 | **Halaman monolitik dengan markup duplikat.** `login.vue` 1.505 baris (78% CSS), `login-super-admin.vue` 1.133, `register-sekolah` 903, `super-admin/dashboard` 546. Kedua halaman login hampir salinan satu sama lain. panduan kode internal menyatakan "keep pages thin". | Tambahkan `layouts/auth.vue` (shell / hero / logo bersama) dan pindahkan gaya auth bersama ke sana; gabungkan kedua halaman login atau bagikan komponen `AuthLoginForm`. Lakukan saat menyentuhnya, bukan refactor sekaligus. |
| I2 | **UI kit dipakai tidak konsisten.** `UiPasswordInput` dan `UiBadge` tidak punya pemakaian; `register-sekolah` memiliki 16 `<input>/<button>` mentah alih-alih `UiTextInput` dst.; halaman login juga masih memakai input mentah. | Pakai kit di halaman baru; migrasikan halaman lama secara oportunistik. Hapus komponen yang tetap tidak dipakai. |
| I3 | **Logika sesi duplikat.** `STORAGE_KEYS` didefinisikan di 3 file (`useAuth`, `useOtp`, `middleware/auth.ts`); baca/tulis token/user berada di 4 tempat; `isAuthenticated` membaca storage di dalam `computed` (tidak reaktif, tidak akan ter-update saat login/logout). | Satu `useSession()` (didukung `useState` + storage) yang memiliki key, `setSession`, `clearSession`, `getToken`, `user`. Belum perlu Pinia. |
| I4 | **Aturan validasi duplikat dan sulit diuji.** Aturan password ada di `useInvitation` dan `update-password.vue`; regex email dua kali di `useAuth`; aturan NIP/NUPTK dan WhatsApp ditulis inline. | `app/utils/validators.ts` (fungsi murni, auto-import) yang dipakai composable dan halaman; target tes unit pertama. |
| I5 | **Penanganan error berulang dan bertipe longgar.** `catch (e: any)` + pemetaan `error.data?.code` diulang di 4 composable; dua interface `ApiError` yang berbeda. Dokumen API (bagian 13) sudah mendefinisikan tabel kode. | Satu tipe `ApiError` + satu peta `errorMessage(code)` (teks Indonesia) yang dipakai semua composable; tambahkan `app/error.vue` untuk error yang tidak tertangani. |
| I6 | **Modul tidak terpakai.** `@nuxt/ui`, `@nuxt/image`, `@nuxt/scripts` dimuat tetapi tidak ada `<U*>`, `<NuxtImg>`, atau `useScript` di mana pun; Nuxt UI menambah lapisan Tailwind/tema di samping sistem token kustom. `engines.npm` diatur padahal proyek memakai Bun. | Hapus ketiga modul (dan paketnya) atau adopsi satu secara sadar. Jika `@nuxt/ui` dipertahankan, `useToast` kustom bertabrakan dengan auto-import-nya. |
| I7 | **Toast lokal diduplikasi di 3 halaman** (objek reaktif + `setTimeout`). | Satu composable `useNotify()` yang merender satu `UiToast` di `app.vue`. |
| I8 | **Disiplin token.** 86 nilai hex yang ditulis keras di luar `variables.css` (60 di `register-sekolah`, 18 di `login-super-admin`, 6 di `Toast`) dan 8 `!important`, keduanya dilarang panduan kode internal. | Petakan warna Figma ke token; pertahankan `!important` hanya jika tak terhindarkan; opsional tambahkan aturan stylelint. |
| I9 | **Dokumen tidak sinkron.** README masih mendokumentasikan `/api/v1/auth/login/guru`, `nuptk`, `npm`, dan "Nuxt 3"; panduan kode internal menyebut "Nuxt 3" (proyek berada di Nuxt 4.5); `.env.example` membawa variabel DB/Redis/JWT yang tidak pernah dibaca frontend. Tidak ada langkah onboarding. | Tulis ulang README (Bun, Nuxt 4, endpoint sebenarnya, tautan ke file ini); pangkas `.env.example` menjadi yang dibaca aplikasi. |
| I10 | **Penamaan / struktur.** `useSekolahInvitation` (admin membuat) vs `useInvitation` (sekolah mendaftar) mudah tertukar; campuran `sekolah` / `schools` / `guru` / `tenaga_pendidik`; tidak ada `layouts/`, `types/`, `error.vue`; `components/layout/` kosong. | Ganti nama (misalnya `useSchoolInvitationAdmin` / `useSchoolRegistration`) atau dokumentasikan; pilih satu bahasa untuk route dan path; taruh tipe bersama di `app/types/`. |
| I11 | **Ketertinggalan versi (semuanya minor/patch).** nuxt 4.5.2 -> 4.7.1, @nuxt/ui 4.11.1 -> 4.13.1, vue 3.5.42 -> 3.5.46, vue-router 5.3.1 -> 5.6.0. `compatibilityDate` adalah 2024-11-01 dan `future.compatibilityVersion: 4` berlebihan di Nuxt 4. | Perbarui setelah gerbang C4 ada. **Tahan** `typescript` 7 dan `@types/node` 26 (target Node 22). |

### Opsional (bisa menunggu)

- Pinia: `useState` sudah cukup sampai ada state lintas halaman (data sekolah, filter, paginasi).
- Sesi cookie httpOnly lewat proxy Nitro (lebih kuat daripada token di storage).
- E2E Playwright untuk login/registrasi; tes komponen `@vue/test-utils`.
- Prettier + `.editorconfig` + `.nvmrc` (Node >= 22.19), husky + lint-staged, workflow CI, konvensi commit.
- Host font sendiri, gambar hero WebP.
- Lapisan i18n hanya jika diperlukan bahasa selain Indonesia.

### Rekomendasi pengujian (Vitest + `@nuxt/test-utils`)

1. **Validator murni** (aturan password 8-16, WhatsApp 08xx/+62, NIP 18 / NUPTK 16, email): cepat, bernilai tinggi, tanpa mock.
2. **Klien API** (C1/C2): 401 -> refresh -> ulangi sekali; refresh gagal -> logout; header Bearer. Tes paling bernilai di proyek ini.
3. **`useOtp`**: hitung mundur dan jeda kirim ulang (fake timers), pemetaan error.
4. **`useInvitation.register`**: pemetaan kode 400/409 (`registerEndpoint`).
5. **Middleware**: guard auth dan role (kasus redirect).
6. Nanti: E2E Playwright untuk alur login dan undangan -> OTP terhadap backend tiruan.

### Urutan yang disarankan

1. **Fase 0 (sekitar setengah hari):** tooling C4 (konfigurasi ESLint, devDeps, perbaiki error TS, setup Vitest, validator + tes).
2. **Fase 1 (1-2 hari):** C2 + C1 + I3 (`useApi`, refresh, `useSession`), lalu middleware role C3. Migrasikan 4 composable.
3. **Fase 2 (berkelanjutan):** I5, I4, I7, lalu I1/I2/I8 saat tiap halaman berikutnya disentuh; I6 dan I9 kapan saja (murah).
4. **Untuk setiap fitur baru:** pakai klien API, validator, dan UI kit, dan tambahkan tes.

**Status per 2026-12-02:** Fase 0 selesai. Fase 1 langkah 1-7 selesai (C2, I3, C3 terpenuhi; C1 sebagian: mekanisme refresh sudah ada dan diuji tetapi **tidak terhubung** karena backend belum menyediakan kontrak refresh/logout, lihat `docs/architecture/API_Architecture.md` Bagian 5 dan keputusan D2). Langkah 8 terblokir.

## 5A. Gerbang Kualitas dan Pengujian (Fase 0, 2026-12-02)

### Perintah

| Perintah | Fungsi | Hasil yang diharapkan sekarang |
|----------|--------|--------------------------------|
| `bun run lint` | ESLint (konfigurasi flat, `@nuxt/eslint`) pada seluruh repo | exit 0, 0 error, 14 warning |
| `bun run lint:fix` | Sama, dengan `--fix`. **Tinjau diff-nya**: perintah ini mengurutkan ulang atribut di halaman/komponen (7 warning yang bisa diperbaiki otomatis) | |
| `bun run typecheck` | `nuxt typecheck` (memakai `vue-tsc`) | exit 0 |
| `bun run test` | `vitest run` (sekali jalan, dipakai untuk CI dan sebelum commit) | 14 file, 304 tes lulus |
| `bun run test:watch` | `vitest` mode watch saat pengembangan | |

Jalankan gerbang lengkap sebelum setiap commit: `bun run lint && bun run typecheck && bun run test && bun run build`.

### Setup

- **ESLint:** `@nuxt/eslint` ada di `modules` (`nuxt.config.ts`); `nuxt prepare` (berjalan saat `bun install`) menghasilkan `.nuxt/eslint.config.mjs`, yang diperluas oleh `eslint.config.mjs` dengan `withNuxt()`. `eslint` adalah devDependency eksplisit (peer dari `@nuxt/eslint`). Satu aturan disetel: `vue/html-self-closing` menerima `<img />` maupun `<img>` (dan `<div></div>`) agar sesuai dengan template yang ada dan menghindari penulisan ulang massal.
- **TypeScript:** `typescript` tetap 5.9.x; `vue-tsc` 3.3.x yang melakukan pengecekan (Golar tidak dipakai). `strict: true` tetap aktif. `typescript.typeCheck: false` di `nuxt.config.ts` hanya menonaktifkan pengecekan saat `dev`/`build`; gunakan `bun run typecheck`.
- **Vitest:** `vitest.config.ts` memakai `defineVitestConfig` dari `@nuxt/test-utils/config` dengan `environment: "nuxt"` dan `happy-dom`, sehingga auto-import (`ref`, `useRuntimeConfig`, `navigateTo`, ...) bekerja persis seperti di aplikasi. Paket: `vitest`, `@nuxt/test-utils`, `@vue/test-utils`, `happy-dom`. Eksekusi pertama membuat `.nuxtrc` (`setups.@nuxt/test-utils="4.4.0"`, ditulis oleh `@nuxt/test-utils`); simpan dan commit.

### Struktur tes dan konvensi

```
test/
└── nuxt/                      # tes yang butuh lingkungan Nuxt (di-type-check dengan tipe aplikasi)
    ├── utils/withSetup.ts     # menjalankan composable di dalam komponen yang di-mount (untuk onUnmounted dll.)
    ├── utils/mockBackend.ts   # $fetch palsu (installFetch + fetchProxy), fixture sesi
    ├── utils/resetAuthState.ts
    ├── api/                   # klien, error, endpoints (+ penjaga drift terhadap kontrak), multipart, service, route-policy
    ├── useAuth.network.test.ts, useInvitation.network.test.ts, useOtp.network.test.ts,
    │   useSekolahInvitation.test.ts   # tes karakterisasi jalur jaringan (request, storage, pesan)
    ├── useSession.test.ts     # session store (key lama) + useSession
    ├── useAuth.test.ts        # validate(), isFormFilled, setRole, togglePassword
    ├── useInvitation.test.ts  # aturan password, aturan WhatsApp, canSubmit, passwordsMatch, clearError
    └── useOtp.test.ts         # hitung mundur (fake timers), format mm:ss, jeda kirim ulang, cek panjang kode
```

- File tes dinamai `<subjek>.test.ts` dan berada di `test/nuxt/` (Nuxt hanya meng-type-check `test/nuxt/**` dengan konteks aplikasi; file di tempat lain dalam `test/` tidak tercakup oleh `bun run typecheck`).
- **Tes tidak boleh membutuhkan backend.** `$fetch` adalah auto-import Nuxt, sehingga `vi.stubGlobal` tidak menjangkaunya. Tiap file tes me-mock-nya sekali dengan `mockNuxtImport('$fetch', async () => (await import('./utils/mockBackend')).fetchProxy)` lalu memanggil `installFetch(handler)` di setiap tes.
- Import subjek secara eksplisit (`~/composables/useAuth`), utamakan `it.each` berbasis tabel untuk validator, dan periksa persis string pesan untuk pengguna (itu adalah teks produk).
- Pakai `vi.useFakeTimers()` untuk timer, dan panggil composable yang memakai lifecycle hook lewat `withSetup`.
- Validator atau composable baru memerlukan tes dalam perubahan yang sama.
- Kode yang ada **tidak** dipindahkan agar bisa diuji: validator berada di dalam composable dan diuji lewat API publiknya.

### Warning lint yang masih terbuka (14, semuanya warning)

- `vue/require-default-prop` (7): prop opsional tanpa default di `Checkbox`, `PasswordInput`, `TextInput` (`label`, `placeholder`, `error`).
- `vue/attributes-order` (7): `@click` / `@submit.prevent` sebelum `aria-label` / `class` / `tabindex` di halaman login, `Toast`, `PasswordInput`, `super-admin/dashboard`. Bisa diperbaiki otomatis dengan `lint:fix` (menyentuh halaman).

Sengaja dibiarkan sebagai warning pada Fase 0 (tanpa refactor halaman/komponen). Perbaiki saat file-file tersebut berikutnya disentuh.

### Alur kerja pengembangan

1. `bun install` (Node >= 22.22.3), lalu `bun run dev`.
2. Saat menulis kode: `bun run test:watch`; editor menampilkan diagnostik ESLint dan `vue-tsc`.
3. Sebelum commit: `bun run lint && bun run typecheck && bun run test && bun run build`. Warning boleh ada; error tidak boleh.
4. Jangan membungkam error dengan `any`, `@ts-ignore`, atau `eslint-disable`; perbaiki tipenya atau diskusikan dulu.

## 6. Catatan Perubahan

### 2026-12-04 — Dockerfile: temuan scan kerentanan image
- **Pemicu:** scan image (commit `f1b8da1`) melaporkan 73 temuan: 45 pada paket npm dan 28 pada paket Alpine.
- **Asal:** temuan npm berasal dari npm 10.9.9 bawaan `node:22-alpine` (versi 11 paket yang ditandai cocok persis), bukan dari dependensi aplikasi; `.output` tidak memuat satu pun. Sisanya dari paket dasar Alpine (`zlib`, `busybox`, `libssl3` / `libcrypto3`).
- **Berubah:** stage `runner` di `Dockerfile` kini menjalankan `apk upgrade --no-cache` dan menghapus npm serta yarn (server hanya menjalankan `node .output/server/index.mjs`). Kode aplikasi, `package.json`, dan `bun.lock` tidak berubah.
- **Penilaian (analisis, bukan uji):** tidak ada temuan yang terjangkau dari luar. CVE zlib ada di `contrib/infback9`, yang tidak ikut ter-compile ke `libz.so`. CVE busybox ada di skrip init paket `busybox-extras-openrc`, yang tidak terpasang. Kedua belas CVE OpenSSL membutuhkan QUIC, AES-GCM-SIV / AES-SIV, CMS, atau DANE. Paket npm hanya terpakai bila `npm` dijalankan di dalam container.
- **Diverifikasi (uji statis, tanpa Docker):** layer `node:22-alpine` (Alpine 3.24.4, Node 22.23.5, dibuat 2026-11-11) diunduh dari registry dan diperiksa; versi paketnya sama dengan yang di-scan. Keenam path yang dihapus memang ada. 45/45 baris npm cocok dengan isi `/usr/local/lib/node_modules/npm` dan 0 tersisa setelah penghapusan. Indeks paket Alpine 3.24 memuat versi perbaikan untuk 28/28 baris OS. Binary `node` hanya memuat `libstdc++`, `libgcc_s`, dan musl (bukan `libz` / `libssl` sistem), dan `libz.so.1.3.2` tidak memuat `inflateBack9`. Server hasil build berjalan tanpa npm di `PATH` (`/health` 200, `/auth/login` 200, route tidak dikenal 404).
- **Belum diverifikasi:** `docker build` dan scan ulang yang sebenarnya (tidak ada Docker di mesin dev). Layer `apk upgrade` ikut ter-cache, jadi build tanpa cache bila ingin mengambil patch OS berikutnya.

### 2026-12-01 — Audit kesiapan pengembangan
- Menambahkan bagian 5 (temuan kritis / penting / opsional, rencana pengujian, urutan yang disarankan). Tidak ada kode yang diubah.

### 2026-12-02 — Pembersihan repo
- **Dihapus (terbukti tidak dirujuk kode maupun dokumen):** `app/assets/icons/container.svg`, `app/assets/images/logo.svg`, `ANALISIS_GAP_FRONTEND.md` (analisis September 2026, sudah digantikan dokumen ini dan kontrak baru; tetap ada di riwayat git), folder kosong `app/components/layout/`, dan artefak build `.output`.
- **Dipindah:** PRD ke `docs/prd/`. **Di-ignore:** `*.bak`, `bun.lock.pre-*`.
- **README.md** ditulis ulang agar sesuai kondisi saat ini (sebelumnya masih Nuxt 3, endpoint login lama, dan `npm`).
- **Dipertahankan walau belum dipakai:** komponen `Badge` dan `PasswordInput` (bagian UI kit di panduan kode internal), ikon `graduation-cap` dan `info-circle`, `.nuxtrc` (dibutuhkan `@nuxt/test-utils`), konfigurasi Docker.

### 2026-12-02 — Penyelarasan dengan kontrak BE terbaru dan PRD
- **Kontrak:** `docs/api/SIMAS_API_Contract.md` diganti dengan `SIMAS_BE_API_Contract_Complete_Organized.md` (file asal di root sudah dihapus karena identik). 45 endpoint (method + path) identik dengan versi sebelumnya, **nomor berubah** (pemetaan di `docs/architecture/API_Architecture.md`). Manifest `ENDPOINTS`, komentar, dan tes diberi nomor baru; tes drift kini membaca indeks endpoint (bagian 2). #1 (`/auth/central/login`) dan #28 (`/schools/me/progress`) ditandai kontrak sebagai perlu konfirmasi ulang.
- **Respons #12 (buat undangan):** UI kini mengikuti kontrak: `link` dan `expired_in_days`. Token ditampilkan dari query `token` pada `link` (`tokenFromLink`), tautan yang disalin dan ditampilkan adalah `link` dari backend, masa berlaku tampil "N hari (sekali pakai)". Masalah `?token=undefined` dan `Invalid Date` hilang. Jika backend ternyata masih mengirim `invitation_token`/`expires_at`, bagian ini perlu ditinjau lagi.
- **HTTP 202 (wajib ganti password):** `ForceUpdateResponse` kini terdokumentasi (`account_state`, `expires_in`, `temp_token`). `useAuth.login` pada 202 mengarahkan ke `/auth/update-password?token=<temp_token>` dan halaman login menampilkan toast info "Anda harus mengganti kata sandi terlebih dahulu". Sebelumnya pengguna tidak diarahkan ke mana pun. Token sementara tidak disimpan di storage. Risiko token di query string tetap berlaku (lihat tinjauan akhir Fase 1).
- **Dicek terhadap PRD, sudah sesuai:** validasi NIP 18 / NUPTK 16 digit; password 8-16 dengan huruf besar, kecil, angka, simbol `!@#$%&*`; WhatsApp 08xx / +62 (10-13 digit); OTP 6 karakter berlaku 3 menit (180 detik, selaras `expires_in: 180` di kontrak); tombol "Ingat saya"; login Super Admin di halaman terpisah.
- **Belum sesuai PRD, menunggu keputusan produk/backend (tidak diubah):** (1) tautan "Lupa kata sandi?" masih `href="#"`, kontrak tidak punya endpoint reset password; (2) tombol kirim ulang OTP aktif setelah 60 detik, sedangkan PRD (FR-28) menyebut aktif saat kode kedaluwarsa; (3) PRD Admin SIMAS meminta dashboard KPI/peta/analitik, tracking dan verifikasi sekolah (kontrak punya `GET /schools`, `GET /schools/{id}`, `legal-documents`, `PUT /schools/{id}/verify` tetapi tanpa tahapan/progres/riwayat/audit), "Kirim Link", metrik tautan, Pengguna Aktif, Log Aktivitas, Akun: belum ada layar maupun endpoint dashboard; (4) nama role final ("Admin SIMAS" vs "Super Admin SIMAS") belum diputuskan; (5) `sk_pendirian` vs `sk_pendirian_file` pada #23 perlu konfirmasi BE; (6) role `register-educator` (#11) dan `GET /admin/onboarding` (#14) ambigu di kontrak.
- **Gerbang:** lint 0 error (14 warning lama), typecheck 0 error, 304 tes lulus, build lulus.

### 2026-12-02 — Fase 1: arsitektur API (langkah 1-7)
- **Keputusan yang diterapkan:** D1/D1b (token tetap di storage lewat `useSession()`, `ssr:false` hanya untuk tiga area terlindungi), D2 (refresh/logout ditanyakan ke backend, **tidak ada endpoint yang diciptakan**), D4 (`app/api/`), D5 (#8–#12 tidak diimplementasikan), D8 ditunda, D9 (kontrak dipindah ke `docs/api/SIMAS_API_Contract.md`).
- **Baru:** `app/api/core/` (manifest `endpoints` 45 endpoint, `errors`, `client`, `multipart`, `route-policy`, `session-store`), `app/api/services/` (auth #1–#4, invitation #13–#16, region #42–#45, admin #7), `app/api/types/`, `app/composables/useSession.ts` dan `useApi.ts`, `app/plugins/api.ts` dan `session.client.ts`, `app/middleware/route-guard.global.ts`.
- **Berubah:** `useAuth`, `useInvitation`, `useOtp`, `useSekolahInvitation` memakai service dan `useSession` (teks UI, request, dan key storage sama seperti sebelumnya). `nuxt.config.ts`: `routeRules` `ssr:false` untuk `/super-admin/**`, `/admin-sekolah/**`, `/guru/**`. `eslint.config.mjs`: `$fetch` dilarang di luar `app/api/**`. Empat halaman kehilangan `definePageMeta({ middleware: ['auth'] })` (diganti guard global). `middleware/auth.ts` dihapus (termasuk `requireRole` yang tidak pernah dipakai dan `/auth/forgot-password`).
- **Perilaku yang berubah dengan sengaja:** (1) membuka area role lain mengarahkan ke dashboard milik sendiri (sebelumnya tidak ada pemeriksaan role); (2) 401 pada request Bearer (mis. buat undangan) mengakhiri sesi dan mengarahkan ke login (perilaku cadangan terdokumentasi, karena belum ada endpoint refresh); (3) menulis sesi menghapus salinan di storage lainnya sehingga login baru tidak tertutup token lama di `localStorage`; (4) `updatePassword` tanpa token di response kini gagal dengan pesan, bukan menyimpan token kosong; (5) sesi dengan token tetapi data user rusak dianggap tidak ada sesi dan dibersihkan; (6) HTTP 202 diputuskan dari status HTTP, bukan dari ada tidaknya field `temp_token`.
- **Temuan:** response #7 (kini #12) yang dibaca halaman Super Admin berbeda dari kontrak; sudah diselaraskan pada entri "Penyelarasan dengan kontrak BE terbaru dan PRD" di atas.
- **Tes:** 302 lulus (sebelumnya 54). Termasuk 55 tes karakterisasi yang ditulis lebih dulu terhadap kode lama dan tetap hijau setelah migrasi (hanya dua pengaturan awal tes yang disesuaikan agar membaca ulang storage), tes drift manifest vs kontrak, dan matriks role × route.
- **Gerbang:** `bun install --frozen-lockfile` (lockfile dan `package.json` tidak berubah), `bun run lint` (0 error, 14 warning yang sama seperti sebelumnya), `bun run typecheck` (0 error), `bun run test` (302 lulus), `bun run build` (lulus). Server hasil build: halaman publik SSR 200, tiga area terlindungi mengirim shell SPA kecil (~3 KB), `/health` 200, `/nope` 404, payload SSR tidak memuat token.
- **Belum dikerjakan:** langkah 8 (refresh/logout nyata, terblokir D2); semua alur belum diuji terhadap backend sungguhan atau di browser; tidak ada perubahan dependensi.

### 2026-12-02 — Usulan arsitektur API (hanya dokumentasi)
- Menambahkan `docs/architecture/API_Architecture.md`, berdasarkan kontrak API (saat itu bernama `SIMAS_API_Contract_Organized_v2.md`, kini `docs/api/SIMAS_API_Contract.md`). Dokumen ini memisahkan perilaku kontrak yang terkonfirmasi `[C]` dari celah `[G]`, asumsi sementara `[A]`, dan usulan `[P]`.
- **Tidak ada kode aplikasi, konfigurasi, atau dependensi yang diubah.** Composable, halaman, dan middleware yang ada tidak disentuh.
- **Spesifikasi backend yang belum ada dicatat (G1-G18),** terpenting: tidak ada endpoint refresh token, tidak ada endpoint logout, tidak ada skema `ForceUpdateResponse`, tidak ada skema error global, satuan `expires_in` tidak diketahui, tidak ada envelope paginasi, CORS tidak dispesifikasikan. Tidak ada endpoint yang diciptakan; refresh/logout didefinisikan sebagai antarmuka dengan path `TBD`.
- Keputusan terbuka D1-D9 tercantum di Bagian 12 dokumen tersebut. Fase 1 dimulai hanya setelah tinjauan.

### 2026-12-02 — Fase 0: Fondasi kualitas
- **devDependencies ditambahkan (Bun):** `eslint ^10.16.0` (sebelumnya hanya transitif di 10.10.0), `vue-tsc ^3.3.14`, `vitest ^5.1.2`, `@nuxt/test-utils ^4.4.0`, `@vue/test-utils ^2.6.0`, `happy-dom ^21.0.4`. Nuxt tetap 4.7.1; `typescript` 5.9.3, `@nuxt/ui` 4.11.1, dan `nitropack` 2.14.0 tidak berubah. Efek samping devDependencies baru di `bun.lock`: `vite` tingkat atas ter-dedupe 8.3.0 → 8.4.0 (sudah versi milik Nuxt sendiri) dan `esbuild` 0.27 → 0.28.
- **File baru:** `eslint.config.mjs`, `vitest.config.ts`, `test/nuxt/*.test.ts` (3), `test/nuxt/utils/withSetup.ts`. **Konfigurasi berubah:** `nuxt.config.ts` (modul `@nuxt/eslint` ditambahkan; `vite.vue.template.transformAssetUrls` yang tidak valid dihapus), skrip `package.json` (`test`, `test:watch`; `lint`, `lint:fix`, `typecheck` dipertahankan).
- **Perbaikan kode (tidak mengubah perilaku, untuk mencapai 0 error lint / 0 error tipe):** `app/components/auth/RoleSwitcher.vue`, `ui/PasswordInput.vue`, `ui/TextInput.vue`: assignment `const props =` yang tidak terpakai dibuang (props dibaca dari template). `app/pages/index.vue`: destructure `isAuthenticated` yang tidak terpakai dibuang. `app/middleware/auth.ts`: argumen `to` yang tidak terpakai di `requireRole` dibuang. `app/composables/useAuth.ts` + `useSekolahInvitation.ts`: `catch (e: any)` diganti `catch (e)` + cast ke tipe `ApiFetchError` baru yang diekspor (pola yang sama dengan `useInvitation`); import `UserRole` yang tidak terpakai dibuang.
- **Diverifikasi:** `bun install` (lockfile stabil), `bun run lint` (0 error, 14 warning), `bun run typecheck` (0 error; error tipe yang sengaja ditanam di `app/` dan di `test/nuxt/` terlaporkan), `bun run test` (54 lulus), `bun run build` (lulus; hanya peringatan Vite `css.devSourcemap` yang sudah diketahui dan info `PLUGIN_TIMINGS`).
- **Belum dikerjakan (di luar Fase 0):** DevTools masih nonaktif; belum ada CI; tidak ada tes untuk jalur jaringan, middleware, halaman, atau komponen; 14 warning lint; Masalah Diketahui 1 (`:src` `~/assets` dinamis di halaman login) tidak disentuh.

### 2026-12-02 — Upgrade Nuxt 4.5.2 → 4.7.1
- **Berubah:** `package.json`: `nuxt ^4.5.2 → ^4.7.1`, `vue ^3.5.42 → ^3.5.46` (dibutuhkan Nuxt 4.7), `engines.node >=22.19.0 → >=22.22.3`. `nuxt.config.ts`: `devtools.enabled` diatur `false` (sementara). Tidak ada yang lain; tidak ada kode aplikasi, UI, Docker, atau dependensi lain yang berubah.
- **Hasil resolusi:** Nuxt 4.7.1, Nitro (`nitropack`) 2.14.0 (v2, paket `nitro` v3 tidak ditambahkan), Vite 8.4.0 (salinan milik Nuxt; `vite` tingkat atas tetap 8.3.0), Vue 3.5.46, `@nuxt/cli` 4.1.1, unhead 3.5.5. `@nuxt/ui` 4.11.1, `@nuxt/image` 2.1.0, `@nuxt/scripts` 1.3.9, `@nuxt/eslint` 1.17.0, `typescript` 5.9.3 tidak berubah.
- **`bun.lock`:** dicadangkan terlebih dahulu (`bun.lock.pre-nuxt-4.7.1.bak` di root proyek, tidak dilacak; hapus setelah upgrade diterima). Diff hanya menyentuh rantai transitif Nuxt / Vue / rolldown / rollup; penghapusan `vue-tsc` yang belum di-commit sebelumnya dipertahankan. `@nuxt/devtools` dan dependensinya keluar dari lockfile.
- **Lingkungan:** Node v22.23.5, Bun 1.4.0 (Nuxt 4.7.1 membutuhkan Node `^22.22.3 || ^24.15 || >=26`).
- **Diverifikasi:** `bun install` OK; `bun run build` OK (klien, server, dan Nitro terbangun; satu-satunya pesan baru adalah peringatan deprecation Vite `css.devSourcemap`); `bun run dev` berjalan sebagai `Nuxt 4.7.1 (with Nitro 2.14.0, Vite 8.4.0 and Vue 3.5.46)`. Lewat HTTP pada server dev: `GET /health` 200; `/`, `/auth/login`, `/auth/login-super-admin`, `/register-sekolah?token=...`, `/auth/update-password?token=...` dan ketiga dashboard dirender 200; `/auth/update-password` tanpa token dialihkan ke `/auth/login` (logika halaman); route tidak dikenal 404. `bun run lint` dan `bun run typecheck` gagal **persis seperti sebelum upgrade** (lihat Masalah Diketahui 6-7); baseline diambil pada 4.5.2 terlebih dahulu.
- **Belum diverifikasi:** login, undangan, OTP, redirect middleware, dan panggilan API berjalan di sisi klien terhadap backend. Tidak ada backend yang terjangkau dan tidak ada eksekusi di browser, sehingga semua ini **belum dijalankan end-to-end**; jalur kodenya hanya memakai API yang stabil (`useRuntimeConfig`, `useRoute`, `navigateTo`, `defineNuxtRouteMiddleware`, `definePageMeta`). Regresi manual masih diperlukan (lihat alur di `PRD SIMAS.md`).
- Entri lama yang menyebut Nuxt 4.5 / Node `^22.19` menggambarkan kondisi pada saat itu.

### 2026-12-01 — Endpoint health dipulihkan
- `server/routes/health.get.ts` ditemukan hilang dari working tree (tidak pernah di-commit, tidak ada di seluruh riwayat git; hanya build `.output/` lama yang masih memilikinya). Dibuat ulang dengan perilaku handler yang dipulihkan dari `.output/server/chunks/routes/health.get.mjs`: `GET /health` mengembalikan `200 {"status":"ok","uptime":<detik>}`.
- **Diverifikasi** pada `nuxt dev` (Nuxt 4.5.2): `GET /health` mengembalikan 200 dengan `cache-control: no-cache` (dari `routeRules` yang sudah ada); path tidak dikenal tetap 404. Docker, compose, `package.json`, dan `bun.lock` tidak disentuh (checksum tidak berubah). `node_modules` tidak lengkap dan dipulihkan dengan `bun install --frozen-lockfile`.

### 2026-12-01 — Perbaikan Docker / produksi
- **Bun di mana-mana:** `Dockerfile` kini menginstal dengan `bun install --frozen-lockfile` (memakai `bun.lock`; binary Bun disalin dari `oven/bun:1.4.0-alpine`). Build dan runtime memakai `node:22-alpine` karena Nuxt 4.5 membutuhkan Node `^22.19 || ^24.11` (file lama memakai Node 20). `engines.node` di `package.json` diatur `>=22.19.0`. Tahapan: base, deps (`--ignore-scripts`), builder (`bun run build`), runner (non-root, `dumb-init`, healthcheck `curl`).
- **Endpoint health:** menambahkan `server/routes/health.get.ts`, `GET /health` mengembalikan `200 {"status":"ok","uptime":n}`. `routeRules` yang ada mempertahankan `cache-control: no-cache`. Dipakai oleh healthcheck Dockerfile dan compose.
- **Base URL API:** kini hanya host (`http://localhost:8080`); composable menambahkan `/api/v1/...` (atau `/auth/...`). Memperbaiki `.env.example` (menghapus `API_BASE_URL` yang tidak terpakai), `docker-compose.yml` (frontend memakai `NUXT_PUBLIC_API_BASE_URL` / `NUXT_PUBLIC_APP_URL`, default `http://localhost:8080`, harus terjangkau dari browser), `README.md`, panduan kode internal. Tidak ada kode aplikasi yang berubah; `nuxt.config.ts` sudah memakai bentuk hanya-host.
- **`cloudflared.exe`:** `git rm --cached`, ditambahkan ke `.gitignore` dan `.dockerignore` (`*.exe`). File lokal dipertahankan. File ini tetap ada di riwayat git sebelumnya (55 MB) kecuali riwayat ditulis ulang.
- **Diverifikasi:** `bun run build` lulus; server hasil build menjawab `/health` dengan 200 (dan 404 untuk route tidak dikenal, sehingga healthcheck `curl -f` berperilaku benar); override `NUXT_PUBLIC_API_BASE_URL` saat runtime muncul di `runtimeConfig` yang dirender; simulasi direktori bersih untuk tahapan Docker (instalasi frozen-lockfile + build tanpa `.env`) lulus. **Docker sendiri tidak tersedia di mesin dev, sehingga `docker build` dan `docker compose up` belum diuji.**

### 2026-12-01 — Penyelarasan dengan PRD
- **Login Guru** kini hanya menerima NIP (18 digit) atau NUPTK (16 digit); label dan placeholder diperbarui (PRD 5.6, API 6.3). Email tidak lagi diterima untuk Guru.
- **WhatsApp** di halaman registrasi divalidasi (08xx 10-13 digit atau +62xx), menampilkan error, dan dikirim ke API dengan spasi/tanda hubung dihapus. Placeholder adalah `081234567890`.
- Halaman **update-password**: 8-16 karakter dan set simbol `!@#$%&*`, daftar persyaratan diperbarui.
- Teks error **OTP** menyebut "6 karakter" (kodenya alfanumerik).
- Dokumentasi dipindahkan ke file ini; landing page ditandai di luar cakupan.

### 2026-12-01 — Refactor alur registrasi dan perbaikan
- Halaman `register-sekolah` kini memakai `useInvitation` dan `useOtp` (script berkurang dari ~320 menjadi ~85 baris). Composable ditulis ulang agar sesuai perilaku sebenarnya halaman: payload register lengkap (`school_name`, `no_whatsapp`, `pernyataan_perwakilan`, `setuju_syarat_ketentuan`) dan penyimpanan sesi setelah OTP.
- Endpoint OTP disatukan menjadi `/api/v1/schools/invitation/{verify,resend}-otp`.
- Aturan password pada registrasi: 8-16 karakter, huruf besar, huruf kecil, angka, simbol `!@#$%&*`, dengan pesan error di bawah field.
- **Memperbaiki tautan undangan yang rusak:** dashboard Super Admin menghasilkan `/auth/register-sekolah?token=…` (route tersebut tidak ada); kini `/register-sekolah?token=…`.
- Ikon halaman registrasi dipindahkan dari `public/` ke import `~/assets`; `public/icons` dan `public/images` dihapus.
- Tipe error diganti nama menjadi `InvitationApiError` (menghindari bentrok dengan `useSekolahInvitation.ApiError`), `any` dihapus di composable baru.
- Pembersihan: komentar `/auth/pusat/login` yang usang diperbaiki, baris kosong di akhir file dihapus, `.gitattributes` ditambahkan (LF).
- panduan kode internal diperbarui (struktur, endpoint, aset, pemecahan masalah).

### Pekerjaan sebelumnya (dari riwayat git dan working tree)
- Halaman login untuk Guru / Admin Sekolah dan login Super Admin terpisah; notifikasi sukses / error login (`Toast`).
- `useAuth`: endpoint `/auth/central/login` dan `/auth/internal/login`, wajib ganti password, penyimpanan token.
- `useSekolahInvitation`: endpoint `/api/v1/admin/schools/invitation`.
- Dashboard role (placeholder) dan middleware auth.
- Ikon baru (`check`, `envelope`, `timer`) dan `green-logo.svg`.
- `SIMAS_API_Documentation.md` menggantikan `dokumentasi API SIMAS .md` (file ini kemudian hilang dan digantikan oleh `docs/api/SIMAS_API_Contract.md`).
