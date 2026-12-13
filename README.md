# SIMAS Dashboard

**Sistem Informasi Akademik Sekolah** — aplikasi web (frontend) untuk mengelola sekolah, tenaga pendidik, dan data akademik dalam satu platform.

![Nuxt](https://img.shields.io/badge/Nuxt-4-00DC82?logo=nuxt&logoColor=white)
![Vue](https://img.shields.io/badge/Vue-3-4FC08D?logo=vuedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-package%20manager-000000?logo=bun&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)

---

## Daftar Isi

- [Fitur](#fitur)
- [Peran Pengguna](#peran-pengguna)
- [Tech Stack](#tech-stack)
- [Memulai](#memulai)
- [Konfigurasi](#konfigurasi)
- [Perintah](#perintah)
- [Struktur Proyek](#struktur-proyek)
- [Arsitektur](#arsitektur)
- [Keamanan](#keamanan)
- [Docker](#docker)
- [Kontribusi](#kontribusi)
- [Dokumentasi](#dokumentasi)

## Fitur

- **Autentikasi berbasis peran** — login terpisah untuk Super Admin dan pengguna sekolah, termasuk alur ganti kata sandi wajib.
- **Registrasi sekolah lewat undangan** — Super Admin membuat tautan undangan sekali pakai; admin sekolah mendaftar dan memverifikasi lewat OTP email.
- **Beranda Super Admin** — ringkasan KPI, peta persebaran sekolah, tren pengguna, dan statistik per kategori.
- **Mode terang dan gelap** pada area Super Admin.
- **Desain responsif** dengan design token terpusat.

## Peran Pengguna

| Peran | Akses |
|-------|-------|
| Super Admin | Mengelola seluruh sekolah dan membuat undangan registrasi |
| Admin Sekolah | Mengelola data sekolahnya sendiri |
| Tenaga Pendidik | Mengakses dashboard guru |

## Tech Stack

| Teknologi | Fungsi |
|-----------|--------|
| [Nuxt 4](https://nuxt.com) (Vue 3) | Framework — SSR untuk halaman publik, SPA untuk area terlindungi |
| TypeScript | Tipe statis |
| CSS Variables | Design token (`app/assets/css/variables.css`) |
| Leaflet | Peta persebaran sekolah |
| Vitest + `@nuxt/test-utils` | Pengujian |
| ESLint | Linting |
| Bun | Package manager |
| Docker | Kontainerisasi |

## Memulai

### Prasyarat

- Node.js **22.22** atau lebih baru
- [Bun](https://bun.sh)
- Backend SIMAS yang berjalan (default `http://localhost:8080`)

### Instalasi

```bash
git clone https://github.com/armasuka-workspace/simas-dashboard.git
cd simas-dashboard
bun install
cp .env.example .env
bun run dev
```

Aplikasi berjalan di <http://localhost:3000>.

## Konfigurasi

Variabel utama di `.env`:

| Variabel | Contoh | Keterangan |
|----------|--------|------------|
| `NUXT_PUBLIC_API_BASE_URL` | `http://localhost:8080` | Host backend, **tanpa** `/api/v1`. Harus bisa dijangkau dari browser |
| `NUXT_PUBLIC_APP_URL` | `http://localhost:3000` | URL publik aplikasi ini |

Nilai dibaca saat runtime, jadi satu image bisa dipakai di beberapa lingkungan. Daftar lengkap (port, database, Redis) ada di [`.env.example`](.env.example).

> Jangan pernah meng-commit file `.env`.

## Perintah

| Perintah | Fungsi |
|----------|--------|
| `bun run dev` | Server pengembangan |
| `bun run build` | Build produksi |
| `bun run preview` | Pratinjau hasil build |
| `bun run lint` / `bun run lint:fix` | Pemeriksaan / perbaikan ESLint |
| `bun run typecheck` | Pemeriksaan tipe |
| `bun run test` / `bun run test:watch` | Menjalankan tes |

## Struktur Proyek

```
app/
├── api/          # Seluruh komunikasi backend: client, manifest endpoint, service, tipe
├── assets/       # CSS (design token), ikon, gambar
├── components/   # auth/, dashboard/, ui/
├── composables/  # State dan logika bersama (useSession, useAuth, ...)
├── layouts/      # Kerangka halaman Super Admin
├── middleware/   # Route guard global
├── pages/        # Rute berbasis file
├── plugins/      # Inisialisasi API client dan sesi
└── utils/        # Helper murni (format angka, grafik, peta)
server/           # Route Nitro: /health, proxy data wilayah, header keamanan
shared/           # Konstanta yang dipakai klien dan server
test/nuxt/        # Unit dan integration test
docs/             # Dokumentasi arsitektur
```

## Arsitektur

- **Satu pintu ke backend.** Semua request lewat `app/api/**`; komponen dan halaman memanggil `useApi()`. Path endpoint hanya didefinisikan di satu manifest.
- **Sesi terpusat.** Token hanya dikelola oleh `useSession()` dan disinkronkan antar-tab.
- **Proteksi rute deklaratif.** Aturan akses ada di satu tabel kebijakan dan dijalankan oleh middleware global.
- **Halaman tipis.** Logika berada di composable sehingga mudah diuji.

Penjelasan lengkap: [`docs/architecture/API_Architecture.md`](docs/architecture/API_Architecture.md).

## Keamanan

- Content-Security-Policy dan header keamanan lain dipasang di produksi (`server/middleware/security-headers.ts`).
- Layanan pihak ketiga yang tidak mendukung CORS diakses lewat proxy server, bukan langsung dari browser.
- Area terlindungi dirender di klien; sesi tidak pernah dikirim ke server Nuxt.

Temukan celah keamanan? Laporkan secara privat ke pengelola repositori, jangan lewat issue publik.

## Docker

```bash
docker compose up -d --build     # build dan jalankan
docker compose logs -f frontend  # lihat log
docker compose down              # hentikan
```

- Isi `JWT_SECRET` dan `POSTGRES_PASSWORD` di `.env`; compose tidak akan jalan jika kosong.
- Repo backend diharapkan berada di `../simas-backend`.
- Healthcheck memakai `GET /health`. Port database dan Redis tidak dibuka ke host.

## Kontribusi

1. Buat branch dari `main` (`feature/nama-fitur` atau `fix/nama-perbaikan`).
2. Ikuti konvensi kode yang ada: `<script setup lang="ts">`, design token untuk warna dan jarak, tanpa `$fetch` di luar `app/api/**`.
3. Pastikan semua pemeriksaan lolos:

   ```bash
   bun run lint && bun run typecheck && bun run test && bun run build
   ```

4. Buka pull request dengan deskripsi perubahan yang jelas.

## Dokumentasi

| Dokumen | Isi |
|---------|-----|
| [`DOCUMENTATION.md`](DOCUMENTATION.md) | Progres fitur, masalah yang diketahui, catatan perubahan |
| [`docs/architecture/API_Architecture.md`](docs/architecture/API_Architecture.md) | Arsitektur lapisan API frontend |
