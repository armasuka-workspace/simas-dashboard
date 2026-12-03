# SIMAS Dashboard — Arsitektur API Frontend

| | |
|---|---|
| **Status** | **Disetujui** (2 Desember 2026). Fase 1 langkah 1-7 sudah diimplementasikan; langkah 8 (refresh/logout nyata) tetap terblokir menunggu backend. Lihat bagian "Status implementasi" di akhir dokumen dan `DOCUMENTATION.md`. |
| **Tanggal** | 2 Desember 2026 |
| **Stack** | Nuxt 4.7.1 (Nitro 2.14, Vite 8.4, Vue 3.5.46), TypeScript 5.9 strict, Bun, Vitest 5 + `@nuxt/test-utils`, ESLint (`@nuxt/eslint`), `vue-tsc` |
| **Sumber kebenaran** | `docs/api/SIMAS_API_Contract.md` (selanjutnya disebut "kontrak"; sebelumnya bernama `SIMAS_API_Contract_Organized_v2.md`). Dokumen tersebut menyebut dirinya *draf, belum diverifikasi terhadap backend yang berjalan*. |
| **Cakupan** | Role aplikasi web: Super Admin, Admin Sekolah, Tenaga Pendidik (cakupan PRD). |

> **Nama file kontrak.** Diputuskan: `SIMAS_API_Contract_Organized_v2.md` adalah sumber kebenaran, dan lokasi/nama akhirnya adalah `docs/api/SIMAS_API_Contract.md` (keputusan D9). Rujukan di panduan kode internal dan `DOCUMENTATION.md` sudah diperbarui.

> **Versi kontrak (2 Desember 2026, sore).** `docs/api/SIMAS_API_Contract.md` sekarang berisi `SIMAS_BE_API_Contract_Complete_Organized.md` (43 endpoint dari enam file BE terbaru + 2 endpoint dari kontrak lama: #1 `POST /auth/central/login` dan #28 `GET /api/v1/schools/me/progress`, keduanya perlu dikonfirmasi ulang). **Himpunan 45 endpoint (method + path) identik, tetapi nomornya berubah.** Nomor di dokumen ini (dan di bagian sebelum tanggal ini) memakai urutan lama; manifest, kode, dan tes memakai nomor baru. Pemetaan lama → baru: 5→10, 6→11, 7→12, 8-12→14-18, 13-16→19-22, 17→23, 18→24, 19-23→5-9, 24-27→25-28, 28→13, 29-41→33-45, 42-45→29-32 (nomor 1-4 tidak berubah). Perubahan isi: G3 terjawab (`ForceUpdateResponse` = `account_state`, `expires_in`, `temp_token`; tidak ada `message` maupun `redirect_to`), dan catatan rekonsiliasi no. 6 kontrak menegaskan respons #12 (dulu #7) adalah `link` + `expired_in_days`.

## Cara membaca dokumen ini

Setiap pernyataan diberi tag agar perilaku yang sudah terkonfirmasi tidak tercampur dengan rancangan:

| Tag | Arti |
|---|---|
| **[C]** | **Terkonfirmasi** (*Confirmed*) oleh kontrak (dikutip atau dirujuk dengan nomor endpoint `#n`). |
| **[G]** | **Celah** (*Gap*): kontrak diam atau saling bertentangan. Perlu jawaban dari backend. Tidak ada yang diimplementasikan berdasarkan celah. |
| **[A]** | **Asumsi** (*Assumption*) yang hanya dipakai sebagai default sementara yang aman, di balik sebuah saklar, sampai celah ditutup. |
| **[P]** | **Usulan** (*Proposal*): rancangan frontend. Menjadi keputusan kita; bukan fakta backend. |

Rujukan silang: `Bagian N` / `Bagian N.M` menunjuk ke dalam dokumen ini; `kontrak §N` dan `#n` menunjuk ke `docs/api/SIMAS_API_Contract.md` (§ = nomor bagiannya, `#n` = nomor endpoint). Pada kolom *Rujukan kontrak* di bawah, angka `§` tanpa keterangan adalah bagian pada kontrak.

Bagian 1 menyatakan apa yang dijanjikan dan tidak dijanjikan backend. Bagian 2–11 adalah arsitekturnya, satu bagian untuk tiap topik yang diminta. Bagian 12 mengumpulkan keputusan yang masih terbuka, Bagian 13 memuat perbedaan antara kode saat ini dan kontrak.

---

# Bagian 1. Apa yang dikonfirmasi kontrak, dan apa yang tidak

## 1.1 Fakta yang terkonfirmasi

| Area | Fakta | Rujukan kontrak |
|---|---|---|
| Base URL | Development: `http://localhost:8080`. Hanya host. | §1, §2.1 |
| Pola path | Auth: `/auth/...`. Selain itu: `/api/v1/...`. "Jangan menambahkan `/api/v1` otomatis ke `/auth/...`". | §1, §6 |
| Jumlah | 45 endpoint (dipetakan di Bagian 7.5). | §1 |
| Tipe konten | JSON untuk body; `multipart/form-data` hanya untuk `POST /api/v1/schools/me/data` (#17). Browser menentukan boundary multipart. | §2.3, #17 |
| Mode autentikasi | Publik; `Authorization: Bearer <access_token>`; dan satu kasus khusus: `PUT /auth/internal/update-password` memakai `Bearer <temp_token>` walau berlabel "No authentication". | §2.2, #4 |
| Role | `super_admin`, `admin_sekolah`, `tenaga_pendidik` muncul sebagai role pada route. | §3 |
| Payload sesi | `SessionResponse` = `access_token`, `refresh_token`, `expires_in`, `account_status`, `onboarding_status`, `redirect_to`, `user{…}`. Dikembalikan oleh #1, #2, #3 (200), #4, #15. | #1–4, #15 |
| Login 202 | `POST /auth/internal/login` dapat menjawab **202 Accepted** yang berarti "wajib ganti password"; tangani sebagai alur yang berbeda, bukan sebagai login. | #3, §6 |
| Identifier login | Admin Sekolah: email. Tenaga Pendidik: NIP/NUPTK hanya angka. Super Admin: `email` pada `/auth/central/login`. | #1, #3 |
| Bentuk error | Contoh eksplisitnya adalah `{ "code": string, "message": string }`. "Jangan berasumsi semua endpoint mengembalikan field yang sama." | §2.2 |
| Kode error yang diketahui | `invalid_request` (400) dan `storage_unavailable` (503) disebut pada deskripsi #17. Tidak ada daftar kode yang lengkap. | #17 |
| Rate limit | Disebut pada login (`login`), verifikasi OTP (`verify_otp`), kirim ulang OTP (`resend_otp`, `429` terdokumentasi). | #1, #3, #15, #16 |
| OTP | Enam karakter **alfanumerik** (jangan divalidasi sebagai angka saja). Contoh response `expires_in: 180`. | #14, §6 |
| `redirect_to` | Backend mengembalikannya di `SessionResponse`; "tangani sesuai kontrak backend, jangan menebak dari nama role". | §6 |
| Batas upload | PDF ≤ 3 MB (`akta_pendirian`, `nib`, `sk_pendirian_file`, `siop`); gambar JPG/PNG ≤ 2 MB (`logo`, `foto_gedung`). Semua field dan file wajib. | #17 |
| Kode wilayah | Harus berasal dari dropdown `/api/v1/regions/*`, bukan teks bebas; tingkat `xx`, `xx.yy`, `xx.yy.zz`, `xx.yy.zz.nnnn`; child harus berada di bawah parent. | #17, #42–45 |
| Input paginasi | `page` (default 1), `limit` (default 10 pada #19, 20 pada #30), filter `search`, `status`. | #19, #30 |
| Presigned URL | #21 mengembalikan presigned URL untuk 4 dokumen legalitas (Super Admin). | #21 |

## 1.2 Celah

G1–G9 sesuai dengan daftar §7 pada kontrak sendiri (butir 1–10, dengan butir 7 dan 8 digabung menjadi G7). G10–G18 ditemukan oleh tinjauan ini.

| ID | Celah | Mengapa penting bagi arsitektur |
|---|---|---|
| **G1** | **Tidak ada endpoint refresh token.** | Tidak bisa mengimplementasikan refresh senyap. Lihat Bagian 5. |
| **G2** | **Tidak ada endpoint logout.** | Tidak bisa mencabut token di sisi server. Lihat Bagian 5.4. |
| **G3** | `ForceUpdateResponse` (202) tidak punya contoh JSON. Kode yang ada mengasumsikan `temp_token`, `message`, `redirect_to`; kontrak hanya menyebut `temp_token` pada deskripsi header update-password. | Union terdiskriminasi untuk hasil login (Bagian 6.3). |
| **G4** | Tidak ada skema `ErrorResponse` global; hanya contoh `{code,message}`. | Normalizer error harus menoleransi apa pun (Bagian 8). |
| **G5** | Satuan `expires_in` tidak disebutkan. Contoh: `1` (placeholder), `900` (#15), `180` untuk OTP. | Perhitungan kedaluwarsa dan refresh proaktif (Bagian 5.5). |
| **G6** | Banyak response hanya `{}` atau placeholder `{ ... }`: #19, #20, #21, #27, #30, #31, … (semua endpoint list/detail). **Tidak ada envelope paginasi** (items/total/pages) yang terdokumentasi. | Tipe response dan helper list belum bisa diketik (Bagian 7.4). |
| **G7** | `POST /api/v1/admin/register-educator` (#6) dan `POST /api/v1/schools/me/register-educator` (#28): deskripsi menyebut admin_sekolah **atau** super_admin, label role hanya menyebut satu. | Kebijakan role dan kepemilikan service. |
| **G8** | Nama field #17: `sk_pendirian` (teks, nomor SK) dan `sk_pendirian_file` (file). kontrak §7 butir 9 menyebut nama finalnya belum terkonfirmasi. | Pembuat FormData (Bagian 10). |
| **G9** | #17 mencantumkan `200` (data wilayah, tampak salin-tempel) sekaligus `201 Sekolah`. | Penanganan sukses pada submit. |
| **G10** | Label role pada #8–#12 kosong, dan teksnya tentang Wali Murid / KYC / siswa, yang menurut PRD berada di luar cakupan web. | Dikeluarkan dari service (Bagian 7.5). |
| **G11** | **Masa berlaku access/refresh token dan kebijakan rotasi** tidak diketahui. | Rancangan refresh (Bagian 5). |
| **G12** | **Cara access token kedaluwarsa ditandai**: hanya `401 ErrorResponse` tanpa kode terdokumentasi (mis. tidak ada `token_expired`). 401 juga dipakai untuk kredensial salah. | Pemicu refresh tidak boleh berputar pada error login (Bagian 5.2). |
| **G13** | **CORS** (origin/header/method yang diizinkan) tidak dispesifikasikan, padahal browser memanggil API langsung. | Keputusan deployment dan proxy dev (D3). |
| **G14** | Nilai `redirect_to` dan enumerasi `onboarding_status` / `account_status`: hanya `need_sekolah_data` dan `active` yang muncul (contoh #15). Nilai `status` sekolah: `pengajuan`, `ditolak` muncul di teks (#26/#30). | Routing pasca-login dan penahanan onboarding (Bagian 9). |
| **G15** | Aturan password: kontrak hanya menyebut `min 8` (registrasi, update-password). PRD/UI mewajibkan 8–16 dengan huruf besar, kecil, angka, karakter khusus. Aturan backend yang sebenarnya dan kode errornya tidak diketahui. | Validator klien vs server (Bagian 13). |
| **G16** | Kegagalan role/izin: endpoint mencantumkan 401 dan 403, tetapi tidak ada kode error yang membedakan "token tidak valid" dari "token valid, role salah" atau dari "akun tidak aktif". | UX guard (Bagian 9). |
| **G17** | Format tanggal: `tanggal_berdiri` berformat `DD-MM-YYYY` pada multipart #17 tetapi `string` biasa pada body JSON (#26). Telepon: input `081…`, contoh response `6281…`. | Konversi form/DTO. |
| **G18** | `429` tidak punya header `Retry-After` atau field body yang terdokumentasi. | UX kirim ulang OTP (cooldown saat ini di sisi klien: 60 dtk). |

**Tidak ada endpoint yang diciptakan dalam dokumen ini.** Bila rancangan memerlukan panggilan refresh atau logout, yang didefinisikan hanyalah *antarmuka* dengan path dibiarkan `TBD (G1)` / `TBD (G2)`.

---

# Bagian 2. Klien API terpusat (topik 1)

## 2.1 Tujuan [P]

1. **Satu tempat** yang berbicara dengan backend. Tidak ada halaman atau composable yang memanggil `$fetch` dengan URL yang dirakit manual (saat ini ada 7 panggilan seperti itu di 4 composable).
2. Seragam: base URL, header auth, timeout, normalisasi error, penanganan 401/refresh, multipart.
3. **Bisa diuji tanpa Nuxt** dan tanpa jaringan (implementasi `$fetch` dapat disuntikkan).
4. **Aman untuk SSR**: tidak ada state mutable tingkat modul yang dapat bocor antar request.

## 2.2 Komponen dasar [P]

Nuxt 4.7.1 membawa `$fetch` (ofetch 1.5). Kita membungkusnya, tidak menggantinya:

- `$fetch.create({ baseURL, … })` untuk instance yang sudah dikonfigurasi.
- `$fetch.raw()` bila **status HTTP** penting (login 200 vs 202).
- Hook ofetch `onRequest` / `onResponseError` untuk menyisipkan header dan menangkap error.
- Retry otomatis bawaan ofetch **dimatikan** (`retry: 0`): mengulang `POST`/`429`/`409` secara otomatis akan keliru di sini. Satu-satunya retry adalah jalur eksplisit "refresh lalu ulangi sekali" (Bagian 5).
- Tidak dipakai: `useFetch` / `useAsyncData` untuk panggilan terautentikasi (keduanya berjalan di server dan berkunci pada URL, sedangkan token berada di browser). `useAsyncData` + klien tidak masalah untuk data referensi **publik** (jenjang, wilayah).
- Tidak dipakai untuk host backend: `useRequestFetch`. Dokumentasi Nuxt (ditambahkan di 4.7.1) menyebut fungsi ini meneruskan header request masuk ke URL **absolut**, yang akan membocorkan cookie atau header lintas origin.

## 2.3 Bentuk [P]

```ts
// app/api/core/client.ts  (proposed; not implemented)

export type AuthMode =
  | 'none'                       // public endpoint
  | 'bearer'                     // access token from the session
  | { temp: string }             // temporary token (update-password, #4)

export interface RequestOptions {
  auth?: AuthMode                // default 'bearer'
  query?: Record<string, string | number | boolean | undefined>
  body?: unknown                 // JSON object, or FormData for multipart
  signal?: AbortSignal
  timeoutMs?: number
  /** Skip the 401 -> refresh -> retry path (login, refresh itself, public calls). */
  noRefresh?: boolean
}

export interface ApiClient {
  request<T>(method: HttpMethod, path: string, opts?: RequestOptions): Promise<T>
  /** Same, but returns the status too (login 200 vs 202). */
  raw<T>(method: HttpMethod, path: string, opts?: RequestOptions): Promise<{ status: number, data: T }>
}

export interface ApiClientDeps {
  baseURL: string
  getAccessToken(): string | null
  /** Resolves true if a new access token is now available. Provided by useSession(); see Part 5. */
  refreshSession?: () => Promise<boolean>
  onSessionExpired?: () => void        // clear session + navigate to login
  fetchImpl?: typeof $fetch            // injected in tests
  defaultTimeoutMs?: number            // e.g. 15_000
}

export function createApiClient(deps: ApiClientDeps): ApiClient
```

## 2.4 Di mana klien dibuat [P]

```
app/plugins/api.ts          // builds the client per Nuxt app instance (per SSR request), provides $api
app/composables/useApi.ts   // `return useNuxtApp().$api`: the only thing pages/composables touch
```

- Dibuat **di dalam plugin**, tidak pernah di tingkat modul, sehingga setiap request SSR memperoleh instance sendiri.
- Membaca `useRuntimeConfig().public.apiBaseUrl` (hanya host; env `NUXT_PUBLIC_API_BASE_URL`) [C, kontrak §2.1].
- Terhubung ke `useSession()` untuk token dan refresh (Bagian 5 dan 6).

## 2.5 Alur request [P]

```
service call ──► client.request(method, path, opts)
                   1. resolve URL: baseURL + path  (path used verbatim, see Part 3)
                   2. headers: Accept: application/json; Authorization per `auth` mode
                      (Content-Type only for JSON; never for FormData)
                   3. timeout + AbortSignal
                   4. send
                   5. 2xx → return data (or {status,data} for raw)
                      !2xx → normalizeError(FetchError) → ApiError
                              if status 401 && auth==='bearer' && !noRefresh && !alreadyRetried
                                 → session refresh path (Part 5)
                   6. throw ApiError (typed, see Part 8)
```

---

# Bagian 3. Konvensi base URL dan path endpoint (topik 2)

## 3.1 Terkonfirmasi [C]

- Base URL adalah **hanya host**. Path dipakai **persis** seperti yang tercantum. Endpoint `/auth/*` tidak pernah diberi `/api/v1`. (kontrak §2.1, §6)

## 3.2 Diusulkan [P]

1. **`baseURL` = `runtimeConfig.public.apiBaseUrl`**, dengan garis miring di akhir dibuang. Pemeriksaan saat start: beri peringatan di dev jika diakhiri `/api/v1` (kesalahan konfigurasi yang pernah terjadi, lihat `DOCUMENTATION.md`).
2. **Satu manifest bertipe** berisi seluruh operasi, diturunkan dari kontrak, adalah satu-satunya tempat string path berada:

```ts
// app/api/core/endpoints.ts  (proposed)
export const ENDPOINTS = {
  'auth.loginCentral':   { method: 'POST', path: '/auth/central/login',               auth: 'none'   },
  'auth.loginInternal':  { method: 'POST', path: '/auth/internal/login',              auth: 'none'   },
  'auth.updatePassword': { method: 'PUT',  path: '/auth/internal/update-password',    auth: 'temp'   },
  'school.getMine':      { method: 'GET',  path: '/api/v1/schools/me',                auth: 'bearer', role: 'admin_sekolah' },
  'educator.updateSchedule': { method: 'PUT',  path: '/api/v1/schools/me/educators/{id}/schedules/{schedule_id}', auth: 'bearer', role: 'admin_sekolah' },
  // … 45 entries, generated/checked against the contract (Part 7.5)
} as const satisfies Record<string, EndpointDef>

export function buildPath(path: string, params?: Record<string, string>): string
// replaces {name}, encodeURIComponent on every value, throws if a placeholder is left unfilled
```

3. **Tidak ada perangkaian string URL di tempat lain.** Aturan ESLint (`no-restricted-syntax` pada identifier `$fetch` di luar `app/api/**`) menegakkannya setelah migrasi selesai.
4. **Query param** lewat `opts.query` (diserialisasi ofetch), tidak pernah dimasukkan ke string path. Nilai `undefined` dibuang.
5. **Tes kontrak** (Bagian 11) menelusuri `ENDPOINTS` dan memastikan: awalan path sesuai kelompoknya (`/auth/` vs `/api/v1/`), `{params}` cocok, method/auth/role sama dengan tabel kontrak. Jika kontrak berubah, manifest dan tes berubah dalam PR yang sama.

## 3.3 CORS dan proxy [G13]

Browser memanggil host backend secara langsung (perilaku saat ini). Itu memerlukan CORS di backend untuk origin Nuxt, termasuk header `Authorization` dan `PUT`/`DELETE`. Kontrak tidak menyebutkannya. Alternatif [P, tidak disarankan sekarang]: proxy `routeRules` Nitro sehingga browser hanya berbicara dengan origin-nya sendiri. Cara ini menyembunyikan backend dan menghilangkan CORS, tetapi menambah satu lompatan, satu tempat lagi untuk timeout dan penanganan header, serta bertabrakan dengan `routeRules['/api/**'] = { cors: true }` yang sudah ada. Keputusan **D3**.

---

# Bagian 4. Header autentikasi dan pengelolaan token (topik 3)

## 4.1 Terkonfirmasi [C]

- Endpoint Bearer memerlukan `Authorization: Bearer <access_token>`; endpoint publik tidak memerlukan token dan token harus dikirim **hanya** di tempat yang mensyaratkannya (kontrak §6).
- `#4` update-password memerlukan `Bearer <temp_token>`.
- Sebuah sesi terdiri dari `access_token`, `refresh_token`, `expires_in`, ditambah `user`, `account_status`, `onboarding_status`, `redirect_to`.

## 4.2 Aturan header [P]

| Mode auth | Header | Kapan |
|---|---|---|
| `none` | tidak ada. Meskipun sesi ada, **token tidak dikirim** ke endpoint publik. | #1, #3, #13–16, #18, #42–45 |
| `bearer` | `Authorization: Bearer <access_token>` dari `useSession()` | semua endpoint lainnya |
| `{ temp }` | `Authorization: Bearer <temp_token>` | hanya #4 |

Aturan tambahan:
- Token dilampirkan **hanya** pada request yang dibangun oleh klien terhadap `baseURL`. Presigned URL (#21) diambil dengan `fetch` biasa, **tanpa** `Authorization` (URL tersebut membawa tanda tangannya sendiri dan akan menolak atau membocorkan header).
- `Content-Type: application/json` hanya untuk body JSON. Untuk `FormData` header **tidak diatur**; browser menambahkan boundary (Bagian 10) [C, kontrak §2.3].
- `Accept: application/json` selalu.
- Jika request `bearer` dibuat tanpa token di sesi, klien melempar `ApiError{ kind: 'unauthenticated' }` **sebelum** panggilan jaringan apa pun, dan aplikasi mengarahkan ke login.

## 4.3 Penyimpanan token [P] (keputusan **D1**)

Perilaku saat ini: token dan JSON user disimpan di `localStorage` (bila "ingat saya") atau `sessionStorage`, dengan key `auth_token`, `refresh_token`, `expires_in`, `user`. Backend mengembalikan token dalam body JSON; kontrak **tidak menyebut cookie** (cookie/httpOnly: 0 sebutan), sehingga skema cookie httpOnly **tidak tersedia** tanpa perubahan di backend.

Usulan, mempertahankan perilaku tetapi membuatnya aman dan terpusat:

1. **Satu pemilik**: hanya `useSession()` yang membaca/menulis storage. Composable dan middleware berhenti menyentuh `localStorage` secara langsung.
2. **Pilihan storage yang sama dengan sekarang** (ingat saya → `localStorage`, selain itu `sessionStorage`) dan **nama key yang sama**, sehingga sesi yang ada bertahan selama migrasi.
3. **Access token juga disimpan di memori** (state sesi). Storage dibaca sekali saat aplikasi mulai (hydrate) dan pada event `storage` dari tab lain.
4. **Jangan pernah menserialisasi sesi ke payload SSR.** `useState` disematkan ke payload HTML di server, sehingga state sesi hanya diisi di klien (plugin klien). Render server selalu melihat "tidak ada sesi".
5. **Pemeriksaan realitas XSS.** Skrip apa pun di halaman dapat membaca `localStorage`. Mitigasi dalam cakupan: CSP ketat (Fase 2), tidak memakai `v-html` dengan data pengguna, skrip pihak ketiga ditinjau (`@nuxt/scripts` terpasang tetapi tidak dipakai). Perbaikan struktural (cookie refresh httpOnly yang diatur backend) memerlukan perubahan di backend; catat sebagai rekomendasi, bukan ketergantungan.

## 4.4 Konsekuensi SSR [P] (keputusan **D1b**)

Karena sesi hanya ada di browser, guard route dan pemeriksaan role berjalan di sisi klien, dan HTML hasil render server untuk halaman terlindungi dapat berkedip sebelum dialihkan. Disarankan: render area terlindungi sebagai SPA melalui route rules:

```ts
// nuxt.config.ts (proposed addition, not applied)
routeRules: {
  '/super-admin/**':   { ssr: false },
  '/admin-sekolah/**': { ssr: false },
  '/guru/**':          { ssr: false },
}
```

Ini menghilangkan hydration mismatch dan kedipan. Halaman login, registrasi, dan `/` tetap SSR. Tidak ada dampak SEO (halaman-halaman ini berada di balik login).

---

# Bagian 5. Strategi refresh access token dan retry (topik 4)

## 5.1 Status: **terhambat backend (G1, G2, G11, G12)**

Kontrak **tidak memiliki endpoint refresh maupun logout**. Kontrak mengembalikan `refresh_token` dan `expires_in` tetapi tidak pernah menjelaskan cara memakainya. Karena itu:

- **Tidak ada path refresh atau logout yang didefinisikan, ditebak, atau ditulis keras (hard-coded)** dalam rancangan ini.
- *Mekanisme* refresh (single-flight, retry sekali, penanganan kegagalan) dispesifikasikan dan dapat dibangun serta diuji unit sekarang dengan fungsi yang disuntikkan. *Penyambungan* ke endpoint sungguhan menunggu jawaban backend.
- Sampai saat itu, default yang dikirim adalah `refreshSession = undefined`: 401 pada request Bearer **membersihkan sesi dan mengarahkan pengguna ke login** [A]. Itu aman, dan sejalan dengan maksud perilaku saat ini.

## 5.2 Algoritma yang diusulkan [P]

Pemicu: response `401` pada request dengan `auth === 'bearer'`, `noRefresh !== true`, dan belum pernah diulang.

```
                       request(bearer) ──► 401
                              │
              refresh available? (deps.refreshSession defined AND config.auth.refreshEnabled)
                 │no                                   │yes
                 ▼                                     ▼
          onSessionExpired()               single-flight: reuse in-progress promise,
          (clear + go to login)            else start refreshSession()
                                                      │
                                   ┌──────────────────┴───────────────────┐
                              refreshed (true)                       failed
                                   │                          ┌─────────┴──────────┐
                  retry ONCE with new token         refresh answered 4xx      network/5xx/timeout
                  (marked as retried)               (token invalid/expired)   (backend unreachable)
                        │                                  │                          │
              2xx → return data                     onSessionExpired()      keep session, throw ApiError
              401 again → onSessionExpired()        (clear + login)         (kind 'network'); user may retry
              other error → throw normally
```

Aturan:
1. **Single-flight.** N request 401 paralel memicu **satu** refresh; sisanya menunggu promise yang sama.
2. **Retry sekali.** Request yang diulang lalu gagal dengan 401 **tidak** me-refresh lagi (tanpa perulangan).
3. **Jangan pernah refresh untuk:** login (#1, #3), panggilan refresh itu sendiri, update-password (#4), endpoint OTP, request `auth: 'none'` apa pun, atau 401 pada request yang membawa temp token. 401 pada *login* berarti kredensial salah, bukan sesi kedaluwarsa (G12).
4. **Hanya kegagalan refresh yang definitif yang membuat pengguna keluar.** Error jaringan atau 5xx saat refresh mempertahankan sesi (backend mungkin hanya sedang mati).
5. **Pemutaran ulang body.** Retry mengirim ulang body JSON yang sama. Untuk `FormData`, klien membangun ulang dari objek sumber aslinya, bukan dari stream yang sudah terpakai (Bagian 10).
6. **Keamanan lintas tab** [P, hanya jika backend merotasi refresh token, G11]: bungkus refresh dengan Web Locks API (`navigator.locks.request('simas-refresh', …)`) dan baca ulang storage setelah memperoleh kunci, agar dua tab tidak memakai refresh token sekali-pakai yang sama. Tanpa rotasi ini opsional.
7. Setelah refresh berhasil: `session.apply(newSessionResponse)` memperbarui token dan `expiresAt`.

## 5.3 Yang harus dispesifikasikan backend (kirimkan daftar ini)

| # | Pertanyaan |
|---|---|
| 1 | Path, method, dan autentikasi untuk refresh token. Request body (nama field untuk refresh token). |
| 2 | Response: `SessionResponse` yang sama? Apakah menyertakan `refresh_token` baru (rotasi)? |
| 3 | Deteksi pemakaian ulang: apa yang terjadi jika refresh token lama dipakai ulang (cabut seluruh rangkaian)? Apakah ada jeda toleransi singkat untuk tab yang bersamaan? |
| 4 | Masa berlaku access token dan refresh token; apakah "ingat saya" mengubahnya (UI mengirim `remember_me`, kontrak tidak mencantumkannya, lihat Bagian 13). |
| 5 | Satuan `expires_in` (detik?) dan apakah itu masa berlaku access token. |
| 6 | Status dan `code` yang tepat untuk: access token kedaluwarsa, access token tidak valid, refresh token kedaluwarsa, refresh token dicabut. (Kita perlu membedakan "kedaluwarsa" dari "kredensial salah", G12.) |
| 7 | CORS: apakah endpoint refresh dapat dipanggil lintas origin dengan header yang sama? |

## 5.4 Logout [G2]

**Terkonfirmasi:** tidak ada. Tidak ada endpoint logout.

**Perilaku sementara [A]:** `session.clear()` menghapus token dan user dari memori dan storage, menyiarkan ke tab lain (event `storage`), dan mengarahkan ke `/auth/login`. Inilah yang dilakukan `useAuth.logout()` saat ini.

**Celah keamanan yang harus dicatat (bukan disembunyikan):** tanpa panggilan ke backend, access dan refresh token tetap **berlaku sampai kedaluwarsa**. Siapa pun yang menyalinnya tetap punya akses. Mitigasi bergantung pada jawaban backend:

| Pertanyaan untuk backend | Dampak pada rancangan |
|---|---|
| Apakah ada panggilan revoke/logout? Path, body (refresh token?), response? | `useSession().logout()` memanggilnya lebih dulu (sebisanya, timeout 3 dtk), lalu membersihkan secara lokal apa pun hasilnya. |
| Apakah mencabut refresh token juga mematikan access token? | Menentukan apakah masa berlaku access token yang pendek adalah satu-satunya perlindungan. |
| Logout di semua perangkat? | Fitur opsional, tidak direncanakan. |

## 5.5 `expires_in` dan refresh proaktif [G5] [A]

- Sementara: perlakukan `expires_in` sebagai **detik** dan simpan `expiresAt = Date.now() + expires_in * 1000` (contoh #15 `900` = 15 menit konsisten dengan ini; contoh `1` hanyalah placeholder). Hanya dipakai untuk tampilan/diagnostik.
- **Tidak ada refresh proaktif (berbasis timer)** sampai G5 terkonfirmasi, karena satuan yang salah dapat menyebabkan badai refresh atau kedaluwarsa tanpa disadari. Refresh reaktif pada 401 (Bagian 5.2) adalah strategi utama.

---

# Bagian 6. Manajemen sesi dengan `useSession()` (topik 5)

## 6.1 Tanggung jawab [P]

`useSession()` adalah **satu-satunya pemilik** state autentikasi. Ia tidak membuat panggilan HTTP sendiri (itu tugas service); ia menyimpan, memulihkan, dan membersihkan.

```ts
// app/composables/useSession.ts  (proposed; not implemented)

export type UserRole = 'super_admin' | 'admin_sekolah' | 'tenaga_pendidik'  // [C] contract §3

export interface SessionUser {              // fields vary between endpoints (G6): keep optional
  id: string
  email?: string
  name?: string
  role: UserRole
  no_whatsapp?: string
  avatar_url?: string
  is_password_updated?: boolean
  // …other documented fields (see SessionResponse), all optional
}

export interface Session {
  accessToken: string
  refreshToken: string
  expiresAt: number | null           // ms epoch, from expires_in (assumed seconds, G5)
  user: SessionUser
  accountStatus?: string             // 'active' seen in #15
  onboardingStatus?: string          // 'need_sekolah_data' seen in #15 (G14)
  redirectTo?: string                // backend-provided (G14), never derived from role here
  persistence: 'local' | 'session'   // "remember me"
}

export interface UseSession {
  // state (readonly refs)
  session: Readonly<Ref<Session | null>>
  user: ComputedRef<SessionUser | null>
  role: ComputedRef<UserRole | null>
  isAuthenticated: ComputedRef<boolean>
  isHydrated: Readonly<Ref<boolean>>          // true after storage was read on the client

  // actions
  hydrate(): void                             // read storage once on client start; legacy keys supported
  apply(resp: SessionResponse, opts: { persistence: 'local' | 'session' }): void
  getAccessToken(): string | null
  clear(reason?: 'logout' | 'expired' | 'forbidden'): void
  logout(): Promise<void>                     // interim = clear() (G2)
}
```

## 6.2 Aturan [P]

1. **Diisi hanya di klien** (Bagian 4.3 butir 4). Di server `session.value === null`.
2. **`hydrate()`** berjalan di plugin klien sebelum middleware route pertama; guard melakukan `await` pada `isHydrated` untuk menghindari kedipan "belum login".
3. **Kompatibilitas lama.** `hydrate()` membaca key yang sudah ada (`auth_token`, `refresh_token`, `expires_in`, `user`) dari `localStorage` lalu `sessionStorage`, sehingga pengguna yang sudah login sebelum migrasi tidak ikut keluar. `apply()` menulis key yang sama.
4. **Lintas tab.** Listener `storage` menjaga tab tetap sinkron (login di satu tab, logout di tab lain).
5. **Data rusak** (JSON tidak valid) diperlakukan sebagai "tidak ada sesi" dan dibersihkan, seperti yang dilakukan `safeJsonParse` saat ini.
6. **Satu penulis untuk OTP.** `useOtp` saat ini menulis `sessionStorage` sendiri; ia akan memanggil `session.apply(resp, { persistence: 'session' })` sebagai gantinya.
7. **Tanpa menebak role.** Tujuan navigasi setelah login memakai `redirect_to` dari backend (G14). Cadangan sementara [A]: peta role → dashboard yang sudah ada, diisolasi dalam satu fungsi `resolvePostLoginPath(session)` yang dikunci oleh tes dan menjadi satu-satunya tempat yang diubah begitu nilai `redirect_to` diketahui.

## 6.3 Hasil login (menangani 202) [P]

```ts
export type LoginOutcome =
  | { kind: 'session'; session: SessionResponse }                      // 200
  | { kind: 'force_password_update'; tempToken: string; message?: string } // 202 (G3)
```

`auth.loginInternal` memakai `client.raw()` dan bercabang berdasarkan **status HTTP**, bukan berdasarkan ada tidaknya sebuah field. Ini memperbaiki kerapuhan laten: saat ini `'temp_token' in response` yang menentukan, dan itu diam-diam rusak jika body 202 memakai nama field lain (G3). Nama field temp-token tetap berstatus **CELAH** sampai backend memberi skemanya; nama itu diisolasi dalam satu fungsi pemeta.

---

# Bagian 7. Organisasi lapisan service API (topik 6)

## 7.1 Lapisan [P]

```
page / component
   │  (UI state: loading, field errors, toasts, navigation)
   ▼
feature composable   useAuth, useInvitation, useOtp, useSekolahInvitation, future useSchool…
   │  (thin; orchestrates; maps ApiError → user message)
   ▼
service              app/api/services/*.service.ts      (one function per endpoint; typed in/out)
   │  (knows method/path/auth/body shape; no UI, no Vue)
   ▼
ApiClient            app/api/core/client.ts             (headers, timeout, errors, 401/refresh)
   ▼
$fetch (ofetch)
```

Aturan: halaman tidak memanggil service atau klien secara langsung untuk mutasi yang memerlukan state UI; composable tidak pernah membangun URL; service tidak pernah menyentuh ref Vue, storage, router, atau toast.

## 7.2 Struktur folder [P]

```
app/
├── api/
│   ├── core/
│   │   ├── client.ts            # createApiClient
│   │   ├── endpoints.ts         # ENDPOINTS manifest + buildPath
│   │   ├── errors.ts            # ApiError, normalizeError, guards
│   │   ├── multipart.ts         # toFormData, file validators
│   │   └── types.ts             # HttpMethod, AuthMode, RequestOptions
│   ├── services/
│   │   ├── auth.service.ts            # #1–4
│   │   ├── admin.service.ts           # #5–7 (+ #8–12 only if confirmed in scope)
│   │   ├── invitation.service.ts      # #13–16
│   │   ├── school.service.ts          # #17–27
│   │   ├── educator.service.ts        # #28–37 (Admin Sekolah)
│   │   ├── educator-portal.service.ts # #38–41 (Tenaga Pendidik)
│   │   └── region.service.ts          # #42–45
│   └── types/                   # request/response types per domain (see 7.4)
├── composables/                 # useSession.ts, useApi.ts (+ existing feature composables)
├── plugins/api.ts
└── middleware/                  # see Part 9
```

Mengapa `app/api/` dengan import eksplisit (bukan composable yang di-auto-import): service adalah fungsi biasa tanpa ketergantungan pada Nuxt, sehingga dapat diuji unit secara terpisah dan dependensinya terlihat pada daftar import. Hanya `useApi()` dan `useSession()` yang menjadi composable auto-import. (Keputusan **D4**, alternatif: auto-import lewat `imports.dirs`.)

## 7.3 Bentuk service [P]

Fungsi factory yang menerima klien menjaga service tetap tanpa state dan mudah di-mock:

```ts
// app/api/services/school.service.ts  (proposed)
export const createSchoolService = (api: ApiClient) => ({
  getMine: () =>
    api.request<MySchoolResponse>('GET', ENDPOINTS['school.getMine'].path),

  list: (q: { status?: string, search?: string, page?: number, limit?: number } = {}) =>
    api.request<SchoolListResponse>('GET', ENDPOINTS['school.list'].path, { query: q }),

  submitMyData: (data: SchoolSubmission) =>
    api.request<SchoolResponse>('POST', ENDPOINTS['school.submitMyData'].path, { body: toSchoolFormData(data) }),
})
```

`useApi()` menyediakan instance siap pakai (`useApi().school.getMine()`), dibangun sekali per instance aplikasi.

## 7.4 Kebijakan pengetikan [P]

1. **Tipe request berasal dari tabel kontrak** (nama field, wajib/opsional, `min`/`max`), ditulis manual di `app/api/types/`. Nama tetap snake_case milik backend di jaringan; pemeta mengubahnya ke camelCase hanya bila UI diuntungkan (form), di composable, bukan di klien.
2. **Tipe response hanya sepresisi kontrak.** Di mana kontrak menampilkan `{}` / `{ ... }` (G6), tipenya berbasis `unknown` dan ditandai `// GAP G6`, mis. `type SchoolListResponse = unknown`. **Kita tidak mengarang envelope list.** Setelah backend memberikan skema sebenarnya, tipe diperketat dan tes diperbarui.
3. Tanpa `any`. ESLint sudah menganggap `@typescript-eslint/no-explicit-any` sebagai error.
4. `SessionResponse` adalah satu-satunya response yang terspesifikasi penuh dan mendapat tipe lengkap (dengan field `user` bersifat opsional, karena contoh #15 hanya mengembalikan 5 field).

## 7.5 Pemetaan endpoint → service (seluruh 45)

| # | Method | Path | Auth | Role (kontrak) | Metode service yang diusulkan |
|--:|---|---|---|---|---|
| 1 | `POST` | `/auth/central/login` | public | — | auth.loginCentral |
| 2 | `POST` | `/auth/central/register` | bearer | `super_admin` | auth.registerSuperAdmin |
| 3 | `POST` | `/auth/internal/login` | public | — | auth.loginInternal |
| 4 | `PUT` | `/auth/internal/update-password` | public (temp token di header Bearer) | — | auth.updatePassword |
| 5 | `POST` | `/api/v1/admin/register-school-admin` | bearer | `super_admin` | admin.registerSchoolAdmin |
| 6 | `POST` | `/api/v1/admin/register-educator` | bearer | `super_admin` | admin.registerEducator |
| 7 | `POST` | `/api/v1/admin/schools/invitation` | bearer | `super_admin` | admin.createSchoolInvitation |
| 8 | `GET` | `/api/v1/admin/onboarding` | bearer | — | — di luar cakupan web (lihat catatan di bawah, G10) |
| 9 | `GET` | `/api/v1/admin/onboarding/{user_id}` | bearer | — | — di luar cakupan web |
| 10 | `PUT` | `/api/v1/admin/onboarding/{user_id}/verify` | bearer | — | — di luar cakupan web |
| 11 | `PUT` | `/api/v1/admin/kyc/{id}/verify` | bearer | — | — di luar cakupan web |
| 12 | `PUT` | `/api/v1/admin/students/{id}/verify` | bearer | — | — di luar cakupan web |
| 13 | `GET` | `/api/v1/schools/invitation/validate` | public | — | invitation.validate |
| 14 | `POST` | `/api/v1/schools/invitation/register` | public | — | invitation.register |
| 15 | `POST` | `/api/v1/schools/invitation/verify-otp` | public | — | invitation.verifyOtp |
| 16 | `POST` | `/api/v1/schools/invitation/resend-otp` | public | — | invitation.resendOtp |
| 17 | `POST` | `/api/v1/schools/me/data` | bearer | `admin_sekolah` | school.submitMyData |
| 18 | `GET` | `/api/v1/schools/levels` | public | — | school.listLevels |
| 19 | `GET` | `/api/v1/schools` | bearer | `super_admin` | school.list |
| 20 | `GET` | `/api/v1/schools/{id}` | bearer | `super_admin` | school.get |
| 21 | `GET` | `/api/v1/schools/{id}/legal-documents` | bearer | `super_admin` | school.getLegalDocuments |
| 22 | `PUT` | `/api/v1/schools/{id}` | bearer | `super_admin` | school.update |
| 23 | `PUT` | `/api/v1/schools/{id}/verify` | bearer | `super_admin` | school.verify |
| 24 | `GET` | `/api/v1/schools/me` | bearer | `admin_sekolah` | school.getMine |
| 25 | `PUT` | `/api/v1/schools/me` | bearer | `admin_sekolah` | school.updateMine |
| 26 | `POST` | `/api/v1/schools/me/resubmit` | bearer | `admin_sekolah` | school.resubmit |
| 27 | `GET` | `/api/v1/schools/me/progress` | bearer | `admin_sekolah` | school.getProgress |
| 28 | `POST` | `/api/v1/schools/me/register-educator` | bearer | `admin_sekolah` | educator.registerByAdmin |
| 29 | `POST` | `/api/v1/schools/me/educators` | bearer | `admin_sekolah` | educator.create |
| 30 | `GET` | `/api/v1/schools/me/educators` | bearer | `admin_sekolah` | educator.list |
| 31 | `GET` | `/api/v1/schools/me/educators/{id}` | bearer | `admin_sekolah` | educator.get |
| 32 | `PUT` | `/api/v1/schools/me/educators/{id}` | bearer | `admin_sekolah` | educator.update |
| 33 | `PUT` | `/api/v1/schools/me/educators/{id}/status` | bearer | `admin_sekolah` | educator.updateStatus |
| 34 | `POST` | `/api/v1/schools/me/educators/{id}/schedules` | bearer | `admin_sekolah` | educator.createSchedule |
| 35 | `GET` | `/api/v1/schools/me/educators/{id}/schedules` | bearer | `admin_sekolah` | educator.listSchedules |
| 36 | `PUT` | `/api/v1/schools/me/educators/{id}/schedules/{schedule_id}` | bearer | `admin_sekolah` | educator.updateSchedule |
| 37 | `DELETE` | `/api/v1/schools/me/educators/{id}/schedules/{schedule_id}` | bearer | `admin_sekolah` | educator.deleteSchedule |
| 38 | `GET` | `/api/v1/educators/me` | bearer | `tenaga_pendidik` | educatorPortal.getMe |
| 39 | `PUT` | `/api/v1/educators/me` | bearer | `tenaga_pendidik` | educatorPortal.updateMe |
| 40 | `GET` | `/api/v1/educators/me/schedules` | bearer | `tenaga_pendidik` | educatorPortal.listMySchedules |
| 41 | `GET` | `/api/v1/educators/me/schedules/this-week` | bearer | `tenaga_pendidik` | educatorPortal.getThisWeek |
| 42 | `GET` | `/api/v1/regions/districts` | public | — | region.listDistricts |
| 43 | `GET` | `/api/v1/regions/provinces` | public | — | region.listProvinces |
| 44 | `GET` | `/api/v1/regions/regencies` | public | — | region.listRegencies |
| 45 | `GET` | `/api/v1/regions/villages` | public | — | region.listVillages |

Catatan:
- **#8–#12** berkaitan dengan "Wali Murid", KYC, dan verifikasi onboarding siswa. PRD menempatkan orang tua dan siswa pada aplikasi mobile, dan kontrak memberi mereka label role kosong (G10). **Tidak ada service yang dibuat** sampai backend mengonfirmasi bahwa endpoint tersebut milik dashboard web.
- #6 vs #28 vs #29: tiga cara membuat tenaga pendidik dengan deskripsi yang tumpang tindih (G7). Service tersedia untuk masing-masing, tetapi pekerjaan UI sebaiknya memilih satu alur saja setelah ada konfirmasi.

---

# Bagian 8. Penanganan error terstandar dan tipe TypeScript (topik 7)

## 8.1 Terkonfirmasi [C] / celah [G4]

Hanya `{ code: string, message: string }` yang ditampilkan, dan kontrak memperingatkan agar tidak mengasumsikannya berlaku di mana-mana. Status yang terdokumentasi per endpoint tercantum di kontrak (400, 401, 403, 404, 409, 429, 503). Kode yang terdokumentasi: hanya `invalid_request` dan `storage_unavailable` (pada teks #17).

## 8.2 Model error yang diusulkan [P]

```ts
// app/api/core/errors.ts  (proposed)

export type ApiErrorKind =
  | 'unauthenticated'   // no token available client-side, or 401 after refresh handling
  | 'forbidden'         // 403
  | 'not_found'         // 404
  | 'conflict'          // 409
  | 'validation'        // 400 (and 422 if it ever appears)
  | 'rate_limited'      // 429
  | 'unavailable'       // 502/503/504
  | 'server'            // other 5xx
  | 'network'           // fetch failed / offline / CORS
  | 'timeout'
  | 'aborted'
  | 'unexpected'        // anything else (e.g. non-JSON body)

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status: number | null       // null for network/timeout/aborted
  readonly code: string | null         // backend `code` if present and a string
  readonly serverMessage: string | null // backend `message` if present and a string
  readonly retryAfterSeconds: number | null // from Retry-After header if the backend ever sends it (G18)
  readonly endpoint?: string           // operation id, for logs
}

export const isApiError = (e: unknown): e is ApiError => e instanceof ApiError
export function normalizeError(e: unknown, endpoint?: string): ApiError
```

Aturan `normalizeError`:
- Menerima `FetchError` ofetch, `AbortError`, `TypeError('Failed to fetch')`, dan apa pun selebihnya.
- Membaca `status`/`statusCode`. Mengambil `data.code` dan `data.message` **hanya jika berupa string**; selain itu nilainya `null` (G4). Tidak pernah melempar error pada body yang aneh (halaman error HTML, body kosong, array).
- Memetakan status → `kind` menurut tabel di atas. Kegagalan jaringan/CORS tidak punya status → `network`.
- **Tidak** memasukkan teks mentah dari server ke UI secara otomatis (lihat 8.3).

## 8.3 Pesan untuk pengguna [P]

1. Teks UI berada di **composable**, dipilih berdasarkan `kind` dan, bila terdokumentasi, berdasarkan `code`:
   ```ts
   const MESSAGES: Partial<Record<ApiErrorKind, string>> = {
     network: 'Tidak dapat terhubung ke server. Periksa koneksi Anda.',
     rate_limited: 'Terlalu banyak percobaan. Coba lagi beberapa saat lagi.',
     unavailable: 'Layanan sedang tidak tersedia. Coba lagi nanti.',
     …
   }
   ```
2. `message` dari backend hanya ditampilkan untuk `validation` (400) dan `conflict` (409), yang diharapkan bermakna, serta dibatasi panjangnya/di-escape (Vue meng-escape secara default; jangan pernah `v-html`).
3. **Teks khusus per kode hanya untuk kode yang terdokumentasi** (`invalid_request`, `storage_unavailable`). Kode saat ini juga bercabang pada `invalid_invitation`, `email_mismatch`, `password_mismatch`, `weak_password`, `invalid_otp`, `otp_expired`; **tidak satu pun muncul di kontrak** (Bagian 13). Semuanya tetap dijalankan (diisolasi dalam satu tabel lookup per service, ditandai `// UNCONFIRMED code`), tidak dihapus, sampai backend mengonfirmasi atau mengoreksinya.
4. **Error tingkat field** tidak dapat diturunkan: kontrak tidak mendokumentasikan struktur error per field (G4). Form mempertahankan validasi sisi klien untuk pesan field; error dari server tampil sebagai pesan tingkat form.
5. **Kebijakan 401/403** (G12, G16): 401 pada request Bearer → jalur refresh atau pembersihan sesi (Bagian 5); 403 → pesan "tidak punya akses" dan **tanpa logout** (sesi valid, role-nya yang salah).

## 8.4 Konvensi hasil service [P]

Service **melempar `ApiError`**; tidak mengembalikan `{ ok, error }`. Composable melakukan `try/catch` dan memetakan ke state UI (ini konvensi yang sudah dipakai `useInvitation`). Pengecualian: hasil bercabang yang memang diharapkan dikembalikan sebagai union bertipe (mis. `LoginOutcome`), tidak pernah dikodekan sebagai exception.

---

# Bagian 9. Perlindungan route berbasis role (topik 8)

## 9.1 Terkonfirmasi [C]

Role per endpoint ada (kontrak §3), ditegakkan backend dengan 401/403. Kontrak tidak mendefinisikan peta route sisi klien. `redirect_to` dan `onboarding_status` dikembalikan setelah login (G14).

## 9.2 Prinsip [P]

1. **Guard di klien adalah UX, bukan keamanan.** Guard mencegah tampilnya layar yang salah. Backend tetap menjadi otoritas (setiap panggilan terlindungi mengembalikan 401/403 sendiri).
2. **Tolak secara default.** Sebuah route hanya publik bila terdaftar sebagai publik.
3. **Satu tabel kebijakan**, satu middleware global, tanpa array middleware per halaman yang bisa terlupa.
4. Guard menunggu `session.isHydrated` (Bagian 6.2).

## 9.3 Tabel kebijakan [P]

```ts
// app/api/core/route-policy.ts  (proposed)  — pure data + pure functions, fully unit-testable
export const ROUTE_POLICY = [
  { prefix: '/auth/login',            access: 'public' },
  { prefix: '/auth/login-super-admin',access: 'public' },
  { prefix: '/auth/update-password',  access: 'public' },   // requires ?token (temp token); page redirects if missing
  { prefix: '/register-sekolah',      access: 'public' },   // requires ?token (invitation)
  { prefix: '/super-admin',           access: { roles: ['super_admin'] } },
  { prefix: '/admin-sekolah',         access: { roles: ['admin_sekolah'] } },
  { prefix: '/guru',                  access: { roles: ['tenaga_pendidik'] } },
  { prefix: '/',                      access: 'authenticated' },  // exact match: redirect by role
] as const

export function decide(path: string, session: SessionSummary | null):
  | { allow: true }
  | { allow: false, redirect: string }   // /auth/login?redirect=<path>, or the user's own home
```

`middleware/auth.ts` saat ini mencantumkan `/auth/forgot-password` sebagai publik; **tidak ada endpoint seperti itu** di kontrak, sehingga dihapus dari kebijakan sampai endpoint-nya ada.

## 9.4 Perilaku [P]

| Situasi | Hasil |
|---|---|
| Tanpa sesi → route terlindungi | Alihkan ke `/auth/login?redirect=<path>` (dengan pemeriksaan path aman: hanya relatif pada origin yang sama). |
| Ada sesi, role salah (mis. `guru` membuka `/super-admin/...`) | Alihkan ke beranda **miliknya sendiri** (`resolvePostLoginPath`), tanpa halaman error, tanpa logout. |
| Ada sesi, halaman auth publik (`/auth/login`) | Alihkan ke beranda. (Saat ini tidak terjadi; perubahan perilaku yang perlu dikonfirmasi dengan produk.) |
| `onboarding_status` menuntut langkah lanjutan | Alihkan ke langkah yang sesuai. Hanya `need_sekolah_data` yang diketahui (G14), dipetakan ke halaman data sekolah yang belum ada; tabel pemetaan kosong secara default dan diisi saat backend mendokumentasikan nilainya. |
| API mengembalikan 403 di tengah sesi | Toast "tidak punya akses"; tetap login. |
| API mengembalikan 401 dan refresh gagal | `clear('expired')` → `/auth/login?reason=session_expired`. |

## 9.5 Catatan implementasi [P]

- `app/middleware/route-guard.global.ts` memanggil `decide()`; tanpa logika lain selain penyambungan.
- Area terlindungi dirender di sisi klien lewat `routeRules ssr:false` (Bagian 4.4); halaman publik tetap SSR.
- Page meta khusus *tidak* diperlukan karena tabel kebijakan berbasis path; ini menghindari boilerplate per halaman dan menyisakan `definePageMeta` untuk `layout`.
- Helper `requireRole()` yang ada di `middleware/auth.ts` digantikan oleh `decide()` ketika Fase 1 melakukan migrasi; tidak diubah sekarang.

---

# Bagian 10. Multipart/form-data dan unggah file (topik 9)

## 10.1 Terkonfirmasi [C]

Hanya **#17 `POST /api/v1/schools/me/data`** yang multipart. Endpoint ini memerlukan **semua** field dan file; teks kosong/spasi saja atau `latitude`, `longitude`, `jumlah_siswa`, `jumlah_pendidik` yang bukan angka → `400 invalid_request`; object storage mati → `503 storage_unavailable`. Kode wilayah divalidasi di server terhadap `wilayah.id` (keberadaan, tingkat, hierarki). `#26 resubmit` (JSON) menyatakan dokumen "harus diunggah ulang" lewat `/schools/me/data` sesudahnya.

| Field | Tipe | Batas |
|---|---|---|
| `nama`, `npsn`, `jenjang` (`sd_mi`\|`smp_mts`\|`sma_smk_ma_mak`), `alamat`, `provinsi_id`, `kabupaten_kota_id`, `kecamatan_id`, `desa_id`, `kode_pos`, `telepon`, `website`, `yayasan`, `kepala_sekolah_nama`, `kepala_sekolah_nip`, `sk_pendirian` (nomor SK) | string | — |
| `latitude`, `longitude` | number | — |
| `jumlah_siswa`, `jumlah_pendidik` | integer | — |
| `tanggal_berdiri` | string `DD-MM-YYYY` | — |
| `akta_pendirian`, `nib`, `sk_pendirian_file`, `siop` | file, PDF | ≤ 3 MB masing-masing |
| `logo`, `foto_gedung` | file, JPG/PNG | ≤ 2 MB masing-masing |

Terbuka: **G8** (nama final `sk_pendirian_file`), **G9** (200 vs 201), **G17** (format tanggal).

## 10.2 Diusulkan [P]

```ts
// app/api/core/multipart.ts  (proposed)
export interface UploadRule { field: string; mimeTypes: string[]; maxBytes: number }

export const SCHOOL_DOC_RULES: UploadRule[] = [
  { field: 'akta_pendirian',    mimeTypes: ['application/pdf'],           maxBytes: 3 * 1024 * 1024 },
  { field: 'nib',               mimeTypes: ['application/pdf'],           maxBytes: 3 * 1024 * 1024 },
  { field: 'sk_pendirian_file', mimeTypes: ['application/pdf'],           maxBytes: 3 * 1024 * 1024 }, // G8
  { field: 'siop',              mimeTypes: ['application/pdf'],           maxBytes: 3 * 1024 * 1024 },
  { field: 'logo',              mimeTypes: ['image/jpeg', 'image/png'],   maxBytes: 2 * 1024 * 1024 },
  { field: 'foto_gedung',       mimeTypes: ['image/jpeg', 'image/png'],   maxBytes: 2 * 1024 * 1024 },
]

export function validateFile(file: File, rule: UploadRule): string | null   // returns a UI message or null
export function toFormData(fields: Record<string, string | number | File>): FormData
```

Aturan:
1. **DTO bertipe masuk, `FormData` keluar.** `SchoolSubmission` (camelCase, angka sebagai angka, tanggal sebagai `Date`/ISO) → `toSchoolFormData()` menghasilkan nama field backend yang persis, angka lewat `String(n)`, tanggal berformat `DD-MM-YYYY` (G17).
2. **Jangan pernah mengatur `Content-Type`** untuk FormData [C, kontrak §2.3]; klien mendeteksi `body instanceof FormData`.
3. **Pra-validasi di sisi klien** dengan batas yang terdokumentasi (tipe berdasarkan MIME **dan** ekstensi, ukuran), untuk umpan balik cepat. Backend tetap berwenang: `400 invalid_request` / `503 storage_unavailable` ditampilkan sebagai pesan tingkat form (`validation` / `unavailable`).
4. **Kewajiban isian dicerminkan di klien**: semua 20 field + 6 file, di-trim, field numerik diperiksa dengan aturan yang sama dengan yang dinyatakan backend (bukan angka → tidak valid).
5. **Field wilayah berasal dari dropdown** yang didukung `region.service` (#42–45), berjenjang lewat `parent_id`; form menyimpan kode, tidak pernah teks yang diketik [C #17].
6. **Retry/refresh dengan file.** Jika terjadi 401→refresh→retry, request dibangun ulang dari DTO aslinya (body `FormData` tidak aman diputar ulang sebagai stream yang sudah terpakai).
7. **Progres/pembatalan.** `$fetch` tidak punya event progres unggah. Pembatalan lewat `AbortSignal` didukung; progress bar memerlukan `XMLHttpRequest` dan **tidak** direncanakan (≤ 16 MB total, enam file); putuskan hanya jika produk memintanya.
8. **Timeout** untuk unggah lebih besar daripada default (mis. 60 dtk). Perlu konfirmasi (tidak ada angka di kontrak).
9. **Unduhan presigned (#21)**: Super Admin menerima URL berumur pendek; ambil sesuai permintaan (saat pengguna mengklik), jangan pernah di-cache, buka dengan `fetch`/`<a>` biasa **tanpa** header Bearer. Masa berlaku URL tidak dispesifikasikan (celah sejenis G6).
10. **Privasi**: jangan mencatat nama/isi `File` atau seluruh FormData pada laporan error (dokumen legalitas).

---

# Bagian 11. Strategi pengujian (topik 10)

## 11.1 Perangkat yang sudah ada [C: kondisi repo]

Vitest 5 dengan `@nuxt/test-utils` (`environment: 'nuxt'`, happy-dom), tes berada di `test/nuxt/` agar `bun run typecheck` mencakupnya; konfigurasi flat ESLint; `vue-tsc`. Sudah ada 54 tes untuk validator/state. `registerEndpoint` (dari `@nuxt/test-utils/runtime`) mem-mock route backend di dalam lingkungan Nuxt.

## 11.2 Piramida [P]

| Level | Apa | Bagaimana | Butuh backend |
|---|---|---|---|
| **1. Unit: logika murni** | `normalizeError` (setiap cabang, body aneh), `buildPath`, `toFormData` + `validateFile`, matriks kebijakan route `decide()`, `resolvePostLoginPath`, hitungan `expiresAt`, `toSchoolFormData` | Berbasis tabel, tanpa mock | Tidak |
| **2. Unit: klien** | Header per `AuthMode` (none/bearer/temp), tanpa token pada panggilan publik, tanpa `Content-Type` untuk FormData, timeout/abort, `retry: 0`, status `raw()`, 401 → refresh single-flight → retry **sekali**, tanpa perulangan, 401 paralel memicu **satu** refresh, variasi kegagalan refresh (4xx → logout, jaringan → pertahankan sesi), pengecualian (login/OTP/update-password tidak pernah refresh) | `createApiClient({ fetchImpl: vi.fn() })`, `refreshSession` palsu, `vi.useFakeTimers()` | Tidak |
| **3. Unit: service** | Untuk tiap metode service: method HTTP, path, query, body, mode auth sama dengan manifest/kontrak; `loginInternal` 200 vs 202 → `LoginOutcome` | Klien palsu yang merekam panggilan | Tidak |
| **4. Deteksi penyimpangan kontrak** | Manifest vs kontrak: 45 entri, method/path/auth/role identik dengan tabel kontrak; kelompok path; setiap `{param}` terbangun. Sebuah skrip mem-parsing bagian 3 `docs/api/SIMAS_API_Contract.md` lalu membandingkan. | Satu file tes yang membaca markdown | Tidak |
| **5. Integrasi composable** | `useAuth` (200 → sesi tersimpan + redirect; 202 → ganti password wajib; pesan 401/403/429), `useInvitation` + `useOtp` (pemetaan 400/409/429), `useSession` (hydrate key lama, apply, clear, event lintas tab, JSON rusak) | `registerEndpoint` + `mountSuspended`/`withSetup`, reset `localStorage` per tes | Tidak (di-mock) |
| **6. Middleware** | `route-guard` dengan matriks kebijakan: tabel role × route, tujuan redirect, parameter `redirect` yang aman, menunggu hydration | Tes unit `decide()` + beberapa tes `mountSuspended`/`navigateTo` | Tidak |
| **7. Smoke backend (opsional, manual/CI malam hari)** | Skrip yang login dengan akun uji dan memanggil beberapa GET, melaporkan penyimpangan terhadap kontrak dan menutup celah (G4–G6). Dikendalikan env; **dikecualikan dari `bun run test`**. | `bun run test:contract` (usulan) dengan `SIMAS_TEST_API_URL` | **Ya** |
| **8. E2E (nanti)** | Login → dashboard, undangan → OTP → unggah data sekolah, redirect role | Playwright terhadap backend tiruan | Di-mock |

## 11.3 Konvensi [P]

- File: `test/nuxt/api/<subjek>.test.ts`; fixture dari contoh JSON kontrak di `test/fixtures/contract/*.json` (disalin apa adanya, dengan nomor endpoint pada nama file). Di mana kontrak hanya menampilkan `{}`, fixture menyatakannya demikian; kita tidak mengarang payload realistis untuk celah.
- **Tidak ada tes yang boleh menyentuh backend sungguhan** kecuali level 7, yang dikecualikan dari eksekusi default.
- Tes ditulis **sebelum** migrasi tiap composable (tes karakterisasi perilaku saat ini), lalu harus tetap hijau setelah diganti ke service.
- Waktu: selalu fake timers; jangan pernah menunggu `setTimeout` sungguhan.
- Tambahkan penjaga ESLint (`no-restricted-syntax` untuk identifier `$fetch` di luar `app/api/**`) saat migrasi selesai, sehingga regresi menggagalkan `bun run lint`.
- Coverage (`@vitest/coverage-v8`) dapat ditambahkan nanti; target `app/api/**` ≥ 90 % baris. Bukan gerbang pada Fase 1.
- Gerbang kualitas tetap: `bun run lint && bun run typecheck && bun run test && bun run build`.

---

# Bagian 12. Keputusan

Semua keputusan di bawah diputuskan pada 2 Desember 2026, kecuali yang ditandai **ditunda** atau **terblokir**.

| ID | Keputusan yang diperlukan | Keputusan |
|---|---|---|
| **D1** | Penyimpanan token | **Diputuskan:** tetap `localStorage`/`sessionStorage` untuk sementara, lewat `useSession()` terpusat. Nama key dipertahankan agar sesi yang ada tetap valid. Token tidak pernah masuk payload SSR. Risiko XSS didokumentasikan (Bagian 4.3), dan penyimpanan berada di balik antarmuka `SessionStore` agar bisa diganti ke cookie httpOnly kelak. |
| **D1b** | Render area terlindungi sebagai SPA | **Diputuskan:** `ssr: false` hanya untuk `/super-admin/**`, `/admin-sekolah/**`, dan `/guru/**`. Halaman publik, login, dan registrasi tidak berubah. Otorisasi backend tetap wajib. |
| **D2** | Spesifikasi refresh/logout dari backend (G1, G2, G11, G12) | **Disetujui untuk ditanyakan ke backend sekarang** (Bagian 5.3 dan 5.4). Tidak ada path atau payload yang diciptakan. Mekanisme refresh sudah dibangun sebagai dependensi yang disuntikkan dan diuji terpisah. **Langkah 8 (integrasi nyata) terblokir** sampai kontrak backend terkonfirmasi. Sementara itu perilaku cadangan yang terdokumentasi berlaku (401 pada request Bearer mengakhiri sesi). |
| **D3** | CORS | Tetap langsung browser→backend (seperti sekarang); header CORS masih perlu dikonfirmasi backend (G13). |
| **D4** | Lokasi service | **Diputuskan:** `app/api/` dengan import eksplisit. Klien API, manifest endpoint, service, dan composable dipisahkan dengan jelas. |
| **D5** | Apakah #8–#12 (Wali Murid / KYC / siswa) masuk cakupan web? | **Diputuskan:** tetap didokumentasikan di kontrak, **dikeluarkan dari implementasi Fase 1** selama di luar cakupan frontend saat ini. Entri manifest ditandai `outOfScope`, tanpa service. |
| **D6** | Nilai `redirect_to` dan status onboarding (G14) | Backend diminta mendaftarkannya; sampai saat itu cadangan role → dashboard berada di satu fungsi (`resolvePostLoginPath`). |
| **D7** | Kebijakan password (G15) | Aturan klien yang lebih ketat (PRD) dipertahankan; tanyakan ke backend apakah menegakkannya. |
| **D8** | Alihkan pengguna yang sudah login keluar dari `/auth/login` | **Ditunda.** Perilaku redirect login yang ada tidak diubah tanpa persetujuan produk lebih lanjut. |
| **D9** | Nama/lokasi file kontrak | **Diputuskan:** `docs/api/SIMAS_API_Contract.md`. Rujukan usang di panduan kode internal dan `DOCUMENTATION.md` sudah diperbarui. |

---

# Bagian 13. Kode vs. kontrak (pengamatan)

> Tabel ini mencatat kondisi **sebelum Fase 1** (kecuali baris 13, yang ditemukan saat implementasi). Hampir semua temuan sudah ditangani oleh migrasi ke `app/api/` dan `useSession()`; yang masih berlaku: nomor 1 (G11), 3, 5, 6, dan 13.

| # | Pengamatan | Lokasi | Catatan |
|---|---|---|---|
| 1 | Login mengirim `remember_me` di body; kontrak hanya mencantumkan `email` atau `identifier`, ditambah `password`. | `useAuth.login` | Kemungkinan diabaikan backend; konfirmasi atau berhenti mengirimnya (G11). |
| 2 | Ganti-password-wajib dideteksi dengan `'temp_token' in response`, field `temp_token`, `message`, `redirect_to` diasumsikan. | `useAuth.login` | Tidak ada di kontrak (G3). Gunakan status HTTP. |
| 3 | `response.token \|\| response.access_token`; tipe memiliki `token?`. | `useAuth`, `useOtp` | Kontrak hanya punya `access_token`. |
| 4 | Path pasca-login dari peta role. | `useAuth.getDashboardPath` | Kontrak menyatakan pakai `redirect_to` (G14). |
| 5 | Kode error `invalid_invitation`, `email_mismatch`, `password_mismatch`, `weak_password`, `invalid_otp`, `otp_expired`. | `useInvitation.register`, `useOtp.verify` | **Tidak ada yang terdokumentasi** (G4). Pertahankan, tandai belum terkonfirmasi. |
| 6 | Tidak ada penanganan `429` pada login/verify-otp (terdokumentasi hanya untuk resend, padahal rate limit ada pada ketiganya). | composable | Tambahkan lewat `kind` `rate_limited`. |
| 7 | `useOtp` menulis `sessionStorage` sendiri; `useAuth` menulis storage; `middleware/auth.ts` membaca storage; `useSekolahInvitation` membaca token lewat `useAuth`. | 4 tempat | Gabungkan di `useSession`. |
| 8 | `refresh_token`/`expires_in` disimpan, tidak pernah dipakai. | semua | Lihat Bagian 5. |
| 9 | Method `update-password` `PUT`, `Bearer temp_token`, field body. | `useAuth.updatePassword` | **Sesuai** kontrak (#4). |
| 10 | `/auth/forgot-password` ada pada daftar route publik. | `middleware/auth.ts` | Endpoint-nya tidak ada. |
| 11 | Pemeriksaan panjang OTP adalah 6 karakter (bukan hanya angka). | `useOtp` | **Sesuai** (alfanumerik) [C]. Pastikan komponen input tidak membatasi ke angka saja. |
| 12 | Dropdown wilayah / form data sekolah / manajemen tenaga pendidik / jadwal: belum ada UI. | — | Service dirancang lebih dulu; UI adalah fase berikutnya. |
| 13 | Halaman Super Admin membaca `invitation_token` dan `expires_at` dari response #7, padahal kontrak menyebut `{ message, email, link, expired_in_days }`. | `super-admin/dashboard.vue`, `useSekolahInvitation` | **Perilaku tidak diubah.** Tipe service menyimpan kedua bentuk sebagai opsional; backend perlu mengonfirmasi bentuk yang benar. |

---

# Status implementasi (Fase 1, 2 Desember 2026)

| Langkah | Isi | Status |
|---|---|---|
| 1 | Tes karakterisasi perilaku lama (`useAuth`, `useInvitation`, `useOtp`, `useSekolahInvitation`) | Selesai; tetap hijau setelah migrasi |
| 2 | `app/api/core/` (`endpoints`, `errors`, `client`, `multipart`) + tes unit | Selesai |
| 3 | Tes drift manifest vs kontrak (45 endpoint) | Selesai |
| 4 | `useSession()`, `session-store`, plugin `api` dan `session.client`, `routeRules ssr:false` | Selesai |
| 5 | Service auth (#1–#4), invitation (#13–#16), region (#42–#45), admin (hanya #7) | Selesai |
| 6 | Migrasi empat composable ke service dan `useSession` | Selesai; teks UI tidak berubah |
| 7 | `decide()` + guard global menggantikan `middleware/auth.ts`; aturan ESLint untuk `$fetch` | Selesai |
| 8 | Integrasi refresh/logout nyata | **Terblokir** (D2) |

Penyimpangan kecil dari rancangan di atas, semuanya demi mempertahankan perilaku yang ada:

- **Guard global hanya berjalan di klien** dan jalur tanpa entri kebijakan dibiarkan ke Nuxt (halaman 404 tetap berfungsi), alih-alih "tolak secara default".
- **Redirect ke login memakai path polos** `/auth/login`, tanpa `?redirect=` dan `?reason=`, karena halaman login belum membacanya.
- **Pengguna yang sudah login tetap bisa membuka `/auth/login`** (D8 ditunda).
- **Klien punya `call()` / `callRaw()` berdasarkan kunci manifest** selain `request()` / `raw()`, supaya method, path, dan mode auth hanya berasal dari manifest.
- **`ApiError.detail`** menyimpan pesan error asli (teks yang dulu tampil di UI sebagai cadangan), sehingga pesan untuk pengguna sama seperti sebelumnya.
- **`Session` menyimpan `expiresIn` mentah**, bukan `expiresAt`, karena satuannya belum terkonfirmasi (G5) dan belum dipakai.
- **`redirect_to` dari backend belum dipakai** (G14); `resolvePostLoginPath()` tetap memakai peta role.
- **`remember_me` tetap dikirim** pada login (G11), karena UI saat ini mengirimnya.
- **Helper multipart hanya generik** (`toFormData`, `validateFile`, batas ukuran). DTO dan aturan field data sekolah menunggu G8, G9, dan G17.

---

*Dokumen ini tidak memuat kode aplikasi. Kode Fase 1 berada di `app/api/`, `app/composables/useSession.ts`, `app/composables/useApi.ts`, `app/plugins/`, dan `app/middleware/route-guard.global.ts`.*
