# SIMAS Dashboard

Sistem Informasi Akademik Sekolah, aplikasi frontend (Nuxt 4, Vue 3, TypeScript).

Autentikasi berbasis role (Super Admin, Admin Sekolah, Tenaga Pendidik) dan registrasi sekolah lewat tautan undangan.

## Tech stack

| Teknologi | Fungsi |
|-----------|--------|
| Nuxt 4.7 (Vue 3) | Framework, SSR untuk halaman publik, SPA untuk area terlindungi |
| TypeScript | Tipe statis |
| CSS Variables | Design tokens (`app/assets/css/variables.css`) |
| Bun | Package manager |
| Vitest + `@nuxt/test-utils` | Tes |
| Docker | Kontainerisasi |

## Memulai

Prasyarat: Node.js 22.22+ dan [Bun](https://bun.sh).

```bash
bun install
cp .env.example .env     # lalu sesuaikan nilainya
bun run dev              # http://localhost:3000
```

## Perintah

| Perintah | Fungsi |
|----------|--------|
| `bun run dev` | Server pengembangan |
| `bun run build` / `bun run preview` | Build produksi / pratinjau |
| `bun run lint` | ESLint |
| `bun run typecheck` | Pemeriksaan tipe |
| `bun run test` | Tes (sekali jalan) |

Sebelum commit: `bun run lint && bun run typecheck && bun run test && bun run build`.

## Variabel lingkungan

```
NUXT_PUBLIC_API_BASE_URL=http://localhost:8080   # host saja, tanpa /api/v1
NUXT_PUBLIC_APP_URL=http://localhost:3000
```

`NUXT_PUBLIC_API_BASE_URL` dibaca saat runtime dan dipakai juga untuk `connect-src` CSP (`server/middleware/security-headers.ts`, hanya aktif di produksi). Daftar lengkap (port, database, dll.) ada di `.env.example`.

## Struktur

```
app/
├── api/          # Semua komunikasi backend: client, manifest endpoint, service, tipe
├── assets/       # Ikon, gambar, CSS
├── components/   # auth/, ui/
├── composables/  # useSession, useAuth, useInvitation, useOtp, ...
├── middleware/   # route-guard.global.ts
├── pages/        # auth/, register-sekolah/, super-admin/, admin-sekolah/, guru/
└── plugins/      # api.ts, session.client.ts
server/           # routes/ (/health), middleware/ (security header)
test/nuxt/        # Tes
docs/             # api/ (kontrak backend), architecture/, prd/
```

## Docker

```bash
docker compose up -d --build
docker compose logs -f frontend
docker compose down
```

Healthcheck memakai `GET /health`.

Syarat: isi `JWT_SECRET` dan `POSTGRES_PASSWORD` di `.env` (compose menolak jalan jika kosong), dan repo backend harus ada di `../simas-backend`. Port database dan Redis tidak dibuka ke host.

## Dokumentasi

| File | Isi |
|------|-----|
| `DOCUMENTATION.md` | Progres terhadap PRD, masalah yang diketahui, catatan perubahan |
| `docs/api/SIMAS_API_Contract.md` | Kontrak API backend (sumber kebenaran) |
| `docs/architecture/API_Architecture.md` | Arsitektur API frontend |
| `docs/prd/` | PRD: registrasi/login dan modul Admin SIMAS |
