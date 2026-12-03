# SIMAS — Backend API Contract & Integration Reference

> Dokumen gabungan untuk integrasi Frontend SIMAS. Detail endpoint, field, enum, request, dan response mengikuti dokumentasi BE yang disediakan. Konten yang belum dispesifikasikan tidak dilengkapi dengan asumsi.

## Status dan Cakupan Dokumen

| Sumber | Cakupan |
|---|---|
| Enam file BE terbaru | 43 endpoint — menjadi acuan utama detail API dalam dokumen ini |
| Kontrak API sebelumnya (`SIMAS_API_Contract_Organized_v2.md`) | 2 endpoint tambahan — dipertahankan dan diberi tanda perlu konfirmasi ulang |
| **Total referensi** | **45 endpoint unik (method + path)** |

**Base URL development:** `http://localhost:8080`  
**Format request:** `application/json`, kecuali endpoint upload yang menggunakan `multipart/form-data`.  
**Format response:** JSON.

## Daftar Isi

1. [Konfigurasi dan Konvensi](#1-konfigurasi-dan-konvensi)
2. [Indeks Endpoint](#2-indeks-endpoint)
3. [Detail Endpoint](#3-detail-endpoint)
   - [3.1 Autentikasi & Akun Super Admin](#31-autentikasi--akun-super-admin)
   - [3.2 Admin – Verification & School Review](#32-admin--verification--school-review)
   - [3.3 School Invitation & Registration](#33-school-invitation--registration)
   - [3.4 School Profile & Onboarding](#34-school-profile--onboarding)
   - [3.5 Wilayah (Master Data)](#35-wilayah-master-data)
   - [3.6 Tenaga Pendidik & Jadwal Mengajar](#36-tenaga-pendidik--jadwal-mengajar)
4. [Alur Integrasi](#4-alur-integrasi-yang-tercantum-dalam-sumber)
5. [Konvensi Integrasi Frontend](#5-konvensi-dan-catatan-integrasi-frontend)
6. [Catatan Rekonsiliasi dan Hal yang Perlu Dikonfirmasi](#6-catatan-rekonsiliasi-dan-hal-yang-perlu-dikonfirmasi-ke-be)
7. [Sumber Dokumen](#7-sumber-dokumen)

## 1. Konfigurasi dan Konvensi

### 1.1 Base URL dan Path

Base URL hanya berisi host, tanpa suffix `/api/v1`:

```env
NUXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

Terdapat dua pola path pada dokumentasi:

- Endpoint autentikasi menggunakan `/auth/...`.
- Endpoint aplikasi menggunakan `/api/v1/...`.

Gunakan path setiap endpoint persis seperti yang ditulis pada indeks. Jangan menambahkan prefix `/api/v1` secara global.

### 1.2 Authentication

- **Public / No authentication:** tidak memerlukan access token.
- **Bearer token required:** sertakan `Authorization: Bearer <access_token>`.
- **Temporary token:** endpoint pembaruan password internal meminta `Authorization: Bearer <temp_token>`, walaupun label autentikasinya pada sumber tertulis `No authentication`.

### 1.3 Content Type

- Gunakan `application/json` untuk request body JSON.
- Gunakan `multipart/form-data` untuk submit data sekolah yang memuat dokumen dan gambar.
- Untuk `FormData` di browser, biarkan browser menentukan multipart boundary.

### 1.4 Error Response

Bentuk error yang ditampilkan dalam contoh dokumentasi adalah:

```json
{
  "code": "string",
  "message": "string"
}
```

Tidak semua endpoint memiliki schema error lengkap. Lihat detail endpoint masing-masing dan jangan mengasumsikan field yang tidak dicantumkan.

## 2. Indeks Endpoint

> Total **45 kombinasi method + path**: 43 tercantum dalam enam file BE terbaru dan 2 dipertahankan dari kontrak sebelumnya. Dua endpoint lama ditandai untuk konfirmasi ulang.

### Autentikasi & Akun Super Admin

| No. | Method | Endpoint | Akses | Role | Sumber |
|---:|---|---|---|---|---|
| 1 | `POST` | `/auth/central/login` | Public | `—` | Kontrak sebelumnya; perlu konfirmasi |
| 2 | `POST` | `/auth/central/register` | Bearer | `super_admin` | 6 file BE terbaru |
| 3 | `POST` | `/auth/internal/login` | Public | `—` | 6 file BE terbaru |
| 4 | `PUT` | `/auth/internal/update-password` | Public | `—` | 6 file BE terbaru |

### Admin – Verification & School Review

| No. | Method | Endpoint | Akses | Role | Sumber |
|---:|---|---|---|---|---|
| 5 | `GET` | `/api/v1/schools` | Bearer | `super_admin` | 6 file BE terbaru |
| 6 | `GET` | `/api/v1/schools/{id}` | Bearer | `super_admin` | 6 file BE terbaru |
| 7 | `GET` | `/api/v1/schools/{id}/legal-documents` | Bearer | `super_admin` | 6 file BE terbaru |
| 8 | `PUT` | `/api/v1/schools/{id}` | Bearer | `super_admin` | 6 file BE terbaru |
| 9 | `PUT` | `/api/v1/schools/{id}/verify` | Bearer | `super_admin` | 6 file BE terbaru |
| 10 | `POST` | `/api/v1/admin/register-school-admin` | Bearer | `super_admin` | 6 file BE terbaru |
| 11 | `POST` | `/api/v1/admin/register-educator` | Bearer | `super_admin` | 6 file BE terbaru |
| 12 | `POST` | `/api/v1/admin/schools/invitation` | Bearer | `super_admin` | 6 file BE terbaru |
| 13 | `POST` | `/api/v1/schools/me/register-educator` | Bearer | `admin_sekolah` | 6 file BE terbaru |
| 14 | `GET` | `/api/v1/admin/onboarding` | Bearer | `Tidak disebutkan` | 6 file BE terbaru |
| 15 | `GET` | `/api/v1/admin/onboarding/{user_id}` | Bearer | `super_admin (berdasarkan deskripsi)` | 6 file BE terbaru |
| 16 | `PUT` | `/api/v1/admin/onboarding/{user_id}/verify` | Bearer | `super_admin (berdasarkan deskripsi)` | 6 file BE terbaru |
| 17 | `PUT` | `/api/v1/admin/kyc/{id}/verify` | Bearer | `super_admin (berdasarkan deskripsi)` | 6 file BE terbaru |
| 18 | `PUT` | `/api/v1/admin/students/{id}/verify` | Bearer | `super_admin (berdasarkan deskripsi)` | 6 file BE terbaru |

### School Invitation & Registration

| No. | Method | Endpoint | Akses | Role | Sumber |
|---:|---|---|---|---|---|
| 19 | `GET` | `/api/v1/schools/invitation/validate` | Public | `—` | 6 file BE terbaru |
| 20 | `POST` | `/api/v1/schools/invitation/register` | Public | `—` | 6 file BE terbaru |
| 21 | `POST` | `/api/v1/schools/invitation/verify-otp` | Public | `—` | 6 file BE terbaru |
| 22 | `POST` | `/api/v1/schools/invitation/resend-otp` | Public | `—` | 6 file BE terbaru |

### School Profile & Onboarding

| No. | Method | Endpoint | Akses | Role | Sumber |
|---:|---|---|---|---|---|
| 23 | `POST` | `/api/v1/schools/me/data` | Bearer | `admin_sekolah` | 6 file BE terbaru |
| 24 | `GET` | `/api/v1/schools/levels` | Public | `—` | 6 file BE terbaru |
| 25 | `GET` | `/api/v1/schools/me` | Bearer | `admin_sekolah` | 6 file BE terbaru |
| 26 | `PUT` | `/api/v1/schools/me` | Bearer | `admin_sekolah` | 6 file BE terbaru |
| 27 | `POST` | `/api/v1/schools/me/resubmit` | Bearer | `admin_sekolah` | 6 file BE terbaru |
| 28 | `GET` | `/api/v1/schools/me/progress` | Bearer | `admin_sekolah` | Kontrak sebelumnya; perlu konfirmasi |

### Wilayah (Master Data)

| No. | Method | Endpoint | Akses | Role | Sumber |
|---:|---|---|---|---|---|
| 29 | `GET` | `/api/v1/regions/districts` | Public | `—` | 6 file BE terbaru |
| 30 | `GET` | `/api/v1/regions/provinces` | Public | `—` | 6 file BE terbaru |
| 31 | `GET` | `/api/v1/regions/regencies` | Public | `—` | 6 file BE terbaru |
| 32 | `GET` | `/api/v1/regions/villages` | Public | `—` | 6 file BE terbaru |

### Tenaga Pendidik & Jadwal Mengajar

| No. | Method | Endpoint | Akses | Role | Sumber |
|---:|---|---|---|---|---|
| 33 | `POST` | `/api/v1/schools/me/educators` | Bearer | `admin_sekolah` | 6 file BE terbaru |
| 34 | `GET` | `/api/v1/schools/me/educators` | Bearer | `admin_sekolah` | 6 file BE terbaru |
| 35 | `GET` | `/api/v1/schools/me/educators/{id}` | Bearer | `admin_sekolah` | 6 file BE terbaru |
| 36 | `PUT` | `/api/v1/schools/me/educators/{id}` | Bearer | `admin_sekolah` | 6 file BE terbaru |
| 37 | `PUT` | `/api/v1/schools/me/educators/{id}/status` | Bearer | `admin_sekolah` | 6 file BE terbaru |
| 38 | `POST` | `/api/v1/schools/me/educators/{id}/schedules` | Bearer | `admin_sekolah` | 6 file BE terbaru |
| 39 | `GET` | `/api/v1/schools/me/educators/{id}/schedules` | Bearer | `admin_sekolah` | 6 file BE terbaru |
| 40 | `PUT` | `/api/v1/schools/me/educators/{id}/schedules/{schedule_id}` | Bearer | `admin_sekolah` | 6 file BE terbaru |
| 41 | `DELETE` | `/api/v1/schools/me/educators/{id}/schedules/{schedule_id}` | Bearer | `admin_sekolah` | 6 file BE terbaru |
| 42 | `GET` | `/api/v1/educators/me` | Bearer | `tenaga_pendidik` | 6 file BE terbaru |
| 43 | `PUT` | `/api/v1/educators/me` | Bearer | `tenaga_pendidik` | 6 file BE terbaru |
| 44 | `GET` | `/api/v1/educators/me/schedules` | Bearer | `tenaga_pendidik` | 6 file BE terbaru |
| 45 | `GET` | `/api/v1/educators/me/schedules/this-week` | Bearer | `tenaga_pendidik` | 6 file BE terbaru |

## 3. Detail Endpoint

### 3.1 Autentikasi & Akun Super Admin

> **Status sumber:** hanya tercantum pada kontrak sebelumnya; tidak muncul dalam enam file BE terbaru. Konfirmasi ulang ke BE sebelum menganggapnya sebagai kontrak aktif.

#### 1. Login Pusat (Super Admin)

`POST` **`/auth/central/login`**

Login for super admin / pusat accounts.

Tanpa autentikasi, rate limit: login.
| Properti | Nilai |
|---|---|
| Autentikasi | Tidak diperlukan |
| Role | Tidak dicantumkan |
| Request Body | `application/json` |

**Field Request Body**
| Field | Tipe | Wajib | Keterangan / Batasan |
|---|---|---:|---|
| `email` | string | Ya | — |
| `password` | string | Ya | — |

**Contoh Request**

```json
{
  "email": "admin.pusat@simas.com",
  "password": "********"
}
```

**Status Response HTTP**
| Status HTTP | Keterangan | Schema Response |
|---:|---|---|
| `200` | OK | `SessionResponse` |
| `400` | Bad Request | `ErrorResponse` |
| `401` | Unauthorized | `ErrorResponse` |

**Contoh Response — 200 OK**

```json
{
  "access_token": "string",
  "account_status": "string",
  "expires_in": 1,
  "onboarding_status": "string",
  "redirect_to": "string",
  "refresh_token": "string",
  "user": {
    "account_status": "string",
    "avatar_url": "string",
    "created_at": "string",
    "email": "user@example.com",
    "email_verified": true,
    "email_verified_at": "user@example.com",
    "google_id": "string",
    "id": "string",
    "is_password_updated": true,
    "last_login_at": "string",
    "name": "string",
    "no_whatsapp": "string",
    "onboarding_status": "string",
    "provider": "string",
    "reminder_email_sent": true,
    "role": "string",
    "updated_at": "string"
  }
}
```

#### 2. Registrasi Super Admin Baru

`POST` **`/auth/central/register`**

**Authentication:** Bearer token required
Register a new super admin account. Only accessible by existing super_admin.
**Role:** `super_admin`
Hanya super admin yang dapat mendaftarkan super admin lain.

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `email` | string | Ya | — |
| `name` | string | Ya | min 3 · max 255 |
| `password` | string | Ya | min 8 |

```json
{
  "email": "newadmin@simas.id",
  "name": "Admin Baru",
  "password": "********"
}
```

##### Example Request

```bash
curl -X POST 'http://localhost:8080/auth/central/register' \
  -H 'Authorization: Bearer <access_token>' \
  -H 'Content-Type: application/json' \
  -d '{
  "email": "newadmin@simas.id",
  "name": "Admin Baru",
  "password": "********"
}'
```

##### Responses

**201 — Created**

*Response model: `SessionResponse`*

```json
{
  "access_token": "string",
  "account_status": "string",
  "expires_in": 1,
  "onboarding_status": "string",
  "redirect_to": "string",
  "refresh_token": "string",
  "user": {
    "account_status": "string",
    "avatar_url": "string",
    "created_at": "string",
    "email": "user@example.com",
    "email_verified": true,
    "email_verified_at": "user@example.com",
    "google_id": "string",
    "id": "string",
    "is_password_updated": true,
    "last_login_at": "string",
    "name": "string",
    "no_whatsapp": "string",
    "onboarding_status": "string",
    "provider": "string",
    "reminder_email_sent": true,
    "role": "string",
    "updated_at": "string"
  }
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**409 — Conflict**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 3. Login Pengguna Internal

`POST` **`/auth/internal/login`**

**Authentication:** No authentication required
Login for internal users (staff, teachers, etc.).
Tanpa autentikasi, rate limit: login.
Admin Sekolah: gunakan email
Tenaga Pendidik: gunakan NIP atau NUPTK (hanya angka)
Response
200 — SessionResponse normal
202 — ForceUpdateResponse — password pertama kali atau reset, wajib ganti via /auth/internal/update-password

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `identifier` | string | Ya | — |
| `password` | string | Ya | — |

```json
{
  "identifier": "admin@sekolah.id",
  "password": "********"
}
```

##### Example Request

```bash
curl -X POST 'http://localhost:8080/auth/internal/login' \
  -H 'Content-Type: application/json' \
  -d '{
  "identifier": "admin@sekolah.id",
  "password": "********"
}'
```

##### Responses

**200 — OK**

*Response model: `SessionResponse`*

```json
{
  "access_token": "string",
  "account_status": "string",
  "expires_in": 1,
  "onboarding_status": "string",
  "redirect_to": "string",
  "refresh_token": "string",
  "user": {
    "account_status": "string",
    "avatar_url": "string",
    "created_at": "string",
    "email": "user@example.com",
    "email_verified": true,
    "email_verified_at": "user@example.com",
    "google_id": "string",
    "id": "string",
    "is_password_updated": true,
    "last_login_at": "string",
    "name": "string",
    "no_whatsapp": "string",
    "onboarding_status": "string",
    "provider": "string",
    "reminder_email_sent": true,
    "role": "string",
    "updated_at": "string"
  }
}
```

**202 — Accepted**

*Response model: `ForceUpdateResponse`*

```json
{
  "account_state": "string",
  "expires_in": 1,
  "temp_token": "string"
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 4. Pembaruan Password Wajib Pengguna Internal

`PUT` **`/auth/internal/update-password`**

**Authentication:** No authentication required
Update password for internal user on first login or forced reset.
Headers: Authorization: Bearer <temp_token>

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `confirm_password` | string | Ya | min 8 |
| `new_password` | string | Ya | min 8 |
| `old_password` | string | Ya | — |

```json
{
  "old_password": "********",
  "new_password": "********",
  "confirm_password": "********"
}
```

##### Example Request

```bash
curl -X PUT 'http://localhost:8080/auth/internal/update-password' \
  -H 'Content-Type: application/json' \
  -d '{
  "old_password": "********",
  "new_password": "********",
  "confirm_password": "********"
}'
```

##### Responses

**200 — OK**

*Response model: `SessionResponse`*

```json
{
  "access_token": "string",
  "account_status": "string",
  "expires_in": 1,
  "onboarding_status": "string",
  "redirect_to": "string",
  "refresh_token": "string",
  "user": {
    "account_status": "string",
    "avatar_url": "string",
    "created_at": "string",
    "email": "user@example.com",
    "email_verified": true,
    "email_verified_at": "user@example.com",
    "google_id": "string",
    "id": "string",
    "is_password_updated": true,
    "last_login_at": "string",
    "name": "string",
    "no_whatsapp": "string",
    "onboarding_status": "string",
    "provider": "string",
    "reminder_email_sent": true,
    "role": "string",
    "updated_at": "string"
  }
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

## B. Admin – Verification & School Review

Bagian ini menggabungkan endpoint administrasi dan verifikasi sekolah dari file **Admin - Verification** serta endpoint list/detail/dokumen/verifikasi sekolah dari file **Sekolah**.

> Catatan: endpoint onboarding/KYC di bagian akhir grup ini menangani **Wali Murid dan data siswa**, bukan alur verifikasi sekolah.

### 3.2 Admin – Verification & School Review

#### 3.2.1 Manajemen dan Verifikasi Sekolah

#### 5. Daftar Sekolah dengan Filter

`GET` **`/api/v1/schools`**

**Authentication:** Bearer token required
Super Admin melihat daftar sekolah dengan filter status dan pencarian.
**Role:** `super_admin`

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `status` | query | string | Tidak disebutkan | Filter status |
| `search` | query | string | Tidak disebutkan | Kata kunci pencarian |
| `page` | query | integer | Tidak disebutkan | Halaman default 1 |
| `limit` | query | integer | Tidak disebutkan | Jumlah per halaman default 10 |

##### Example Request

```python
import requests

response = requests.get(
    "http://localhost:8080/api/v1/schools",
    headers={
        "Authorization": "Bearer <access_token>",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

```json
{}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 6. Detail Sekolah dan Riwayat Status

`GET` **`/api/v1/schools/{id}`**

**Authentication:** Bearer token required
Detail sekolah dengan history state log. Super Admin only.
**Role:** `super_admin`

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | Ya | Sekolah ID |

##### Example Request

```python
import requests

response = requests.get(
    "http://localhost:8080/api/v1/schools/{id}",
    headers={
        "Authorization": "Bearer <access_token>",
    },
)
print(response.json())
```

##### Responses

**200 — {sekolah, state_logs}**

```json
{}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**404 — Not Found**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 7. Generate Presigned URL Dokumen Legalitas

`GET` **`/api/v1/schools/{id}/legal-documents`**

**Authentication:** Bearer token required
Generate presigned URL untuk preview/download 4 dokumen legalitas. Super Admin only.
**Role:** `super_admin`
Mengembalikan presigned URL untuk dokumen legalitas.

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | Ya | Sekolah ID |

##### Example Request

```python
import requests

response = requests.get(
    "http://localhost:8080/api/v1/schools/{id}/legal-documents",
    headers={
        "Authorization": "Bearer <access_token>",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

```json
{}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 8. Perbarui Data Sekolah oleh Super Admin

`PUT` **`/api/v1/schools/{id}`**

**Authentication:** Bearer token required
Update data sekolah. Super Admin only.
**Role:** `super_admin`

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | Ya | Sekolah ID |

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `alamat` | string | Ya | max 1000 |
| `desa_id` | string | Ya | max 50 |
| `jenjang` | string | Ya | One of: sd_mi | smp_mts | sma_smk_ma_mak |
| `kabupaten_kota_id` | string | Ya | max 50 |
| `kecamatan_id` | string | Ya | max 50 |
| `kepala_sekolah_nama` | string | Ya | max 255 |
| `kepala_sekolah_nip` | string | Ya | max 30 |
| `kode_pos` | string | Ya | max 10 |
| `latitude` | number | Ya | — |
| `logo_url` | string | Ya | — |
| `longitude` | number | Ya | — |
| `nama` | string | Ya | — |
| `npsn` | string | Ya | — |
| `provinsi_id` | string | Ya | max 50 |
| `sk_pendirian` | string | Ya | max 100 |
| `tanggal_berdiri` | string | Ya | — |
| `telepon` | string | Ya | max 20 |
| `website` | string | Ya | max 255 |
| `yayasan` | string | Ya | max 255 semua field wajib |

```json
{
  "nama": "SD Negeri 1 Baru",
  "npsn": "12345678",
  "jenjang": "sd_mi",
  "alamat": "Jl. Pendidikan No. 1",
  "provinsi_id": "31",
  "kabupaten_kota_id": "31.71",
  "kecamatan_id": "31.71.01",
  "desa_id": "31.71.01.1001",
  "kode_pos": "10110",
  "latitude": -6.2088,
  "longitude": 106.8456,
  "telepon": "0211234567",
  "website": "https://sekolah.sch.id",
  "logo_url": "https://cdn.simas.id/logo.png",
  "yayasan": "Yayasan Pendidikan",
  "kepala_sekolah_nama": "Budi Santoso",
  "kepala_sekolah_nip": "198501152009011001",
  "tanggal_berdiri": "01-01-2000",
  "sk_pendirian": "SK/001/2000"
}
```

##### Example Request

```python
import requests

response = requests.put(
    "http://localhost:8080/api/v1/schools/{id}",
    headers={
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
    },
    json={
        "nama": "SD Negeri 1 Baru",
        "npsn": "12345678",
        "jenjang": "sd_mi",
        "alamat": "Jl. Pendidikan No. 1",
        "provinsi_id": "31",
        "kabupaten_kota_id": "31.71",
        "kecamatan_id": "31.71.01",
        "desa_id": "31.71.01.1001",
        "kode_pos": "10110",
        "latitude": -6.2088,
        "longitude": 106.8456,
        "telepon": "0211234567",
        "website": "https://sekolah.sch.id",
        "logo_url": "https://cdn.simas.id/logo.png",
        "yayasan": "Yayasan Pendidikan",
        "kepala_sekolah_nama": "Budi Santoso",
        "kepala_sekolah_nip": "198501152009011001",
        "tanggal_berdiri": "01-01-2000",
        "sk_pendirian": "SK/001/2000",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

*Response model: `Sekolah`*

```json
{
  "admin_sekolah_id": "string",
  "akta_pendirian_url": "string",
  "alamat": "string",
  "created_at": "string",
  "desa_id": "string",
  "email": "user@example.com",
  "foto_gedung_url": "string",
  "id": "string",
  "jenjang": "string",
  "jumlah_pendidik": 1,
  "jumlah_siswa": 1,
  "kabupaten_kota_id": "string",
  "kecamatan_id": "string",
  "kepala_sekolah_nama": "string",
  "kepala_sekolah_nip": "string",
  "kode_pos": "string",
  "latitude": 1,
  "logo_url": "string",
  "longitude": 1,
  "nama": "string",
  "nib_url": "string",
  "npsn": "string",
  "provinsi_id": "string",
  "siop_url": "string",
  "sk_pendirian": "string",
  "sk_pendirian_url": "string",
  "status": "string",
  "tanggal_berdiri": "string",
  "telepon": "string",
  "tracking_code": "string",
  "updated_at": "string",
  "website": "string",
  "yayasan": "string"
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 9. Verifikasi Pengajuan Sekolah

`PUT` **`/api/v1/schools/{id}/verify`**

**Authentication:** Bearer token required
Super Admin setuju/tolak pengajuan sekolah. Setuju: status -> aktif (auto-generate akun admin_sekolah). Tolak: status -> ditolak.
**Role:** `super_admin`

##### Efek Verifikasi

| Status Baru | Efek |
|---|---|
| `aktif` | Auto-create akun admin_sekolah, kirim email kredensial |
| `ditolak` | Kirim email alasan penolakan ke sekolah |

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | Ya | Sekolah ID |

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `catatan` | string | Ya | — |
| `status_baru` | string | Ya | One of: menunggu_verifikasi | aktif | ditolak |

```json
{
  "status_baru": "aktif",
  "catatan": "Data lengkap, diterima"
}
```
Tolak

```json
{
  "status_baru": "ditolak",
  "catatan": "Dokumen NIB tidak valid, mohon upload ulang"
}
```

##### Example Request

```python
import requests

response = requests.put(
    "http://localhost:8080/api/v1/schools/{id}/verify",
    headers={
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
    },
    json={
        "status_baru": "aktif",
        "catatan": "Data lengkap, diterima",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

*Response model: `Sekolah`*

```json
{
  "admin_sekolah_id": "string",
  "akta_pendirian_url": "string",
  "alamat": "string",
  "created_at": "string",
  "desa_id": "string",
  "email": "user@example.com",
  "foto_gedung_url": "string",
  "id": "string",
  "jenjang": "string",
  "jumlah_pendidik": 1,
  "jumlah_siswa": 1,
  "kabupaten_kota_id": "string",
  "kecamatan_id": "string",
  "kepala_sekolah_nama": "string",
  "kepala_sekolah_nip": "string",
  "kode_pos": "string",
  "latitude": 1,
  "logo_url": "string",
  "longitude": 1,
  "nama": "string",
  "nib_url": "string",
  "npsn": "string",
  "provinsi_id": "string",
  "siop_url": "string",
  "sk_pendirian": "string",
  "sk_pendirian_url": "string",
  "status": "string",
  "tanggal_berdiri": "string",
  "telepon": "string",
  "tracking_code": "string",
  "updated_at": "string",
  "website": "string",
  "yayasan": "string"
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**409 — Conflict**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**503 — Service Unavailable**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 3.2.2 Registrasi Akun dan Undangan oleh Admin

#### 10. Registrasi Admin Sekolah oleh Super Admin

`POST` **`/api/v1/admin/register-school-admin`**

**Authentication:** Bearer token required
Register a new admin_sekolah account. Only accessible by super_admin. Auto-generates a temporary password.
**Role:** `super_admin`

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `email` | string | Ya | — |
| `name` | string | Ya | min 3 · max 255 |

```json
{
  "email": "admin@sekolah.id",
  "name": "Kepala Sekolah"
}
```

##### Example Request

```python
import requests

response = requests.post(
    "http://localhost:8080/api/v1/admin/register-school-admin",
    headers={
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
    },
    json={
        "email": "admin@sekolah.id",
        "name": "Kepala Sekolah",
    },
)
print(response.json())
```

##### Responses

**201 — Created**

```json
{
  "message": "Akun admin_sekolah berhasil dibuat",
  "user": { ... },
  "temp_password": "********"
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**409 — Conflict**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 11. Registrasi Tenaga Pendidik melalui Admin API

`POST` **`/api/v1/admin/register-educator`**

**Authentication:** Bearer token required
Register a new tenaga_pendidik account. Only accessible by admin_sekolah or super_admin. Auto-generates a temporary password.
**Role:** `super_admin`
Mendaftarkan akun tenaga_pendidik secara langsung oleh super admin.

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `email` | string | Ya | — |
| `name` | string | Ya | min 3 · max 255 |

```json
{
  "email": "guru@sekolah.id",
  "name": "Guru Matematika"
}
```

##### Example Request

```python
import requests

response = requests.post(
    "http://localhost:8080/api/v1/admin/register-educator",
    headers={
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
    },
    json={
        "email": "guru@sekolah.id",
        "name": "Guru Matematika",
    },
)
print(response.json())
```

##### Responses

**201 — Created**

```json
{
  "message": "Akun tenaga_pendidik berhasil dibuat",
  "user": { ... },
  "temp_password": "********"
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**409 — Conflict**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 12. Buat Undangan Registrasi Sekolah

`POST` **`/api/v1/admin/schools/invitation`**

**Authentication:** Bearer token required
Super Admin generates a one-time registration link for a school. Link expires in 7 days.
**Role:** `super_admin`
Membuat invitation token untuk registrasi admin sekolah.
Response 201
Token invitation ada di query token pada link (sekali pakai, berlaku 7 hari). Email berisi link yang sama dikirim ke penerima.

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `email` | string | Ya | — |
| `name` | string | Ya | min 3 · max 255 |

```json
{
  "email": "sekolah.baru@simas.id",
  "name": "Admin Sekolah Baru"
}
```

##### Example Request

```python
import requests

response = requests.post(
    "http://localhost:8080/api/v1/admin/schools/invitation",
    headers={
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
    },
    json={
        "email": "sekolah.baru@simas.id",
        "name": "Admin Sekolah Baru",
    },
)
print(response.json())
```

##### Responses

**201 — Created**

```json
{
  "message": "Undangan registrasi sekolah berhasil dibuat",
  "email": "sekolah.baru@simas.id",
  "link": "https://frontend.example/register-sekolah?token=<invitation_token>",
  "expired_in_days": 7
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**409 — Conflict**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 13. Registrasi Tenaga Pendidik oleh Admin Sekolah

`POST` **`/api/v1/schools/me/register-educator`**

**Authentication:** Bearer token required
Register a new tenaga_pendidik account. Only accessible by admin_sekolah or super_admin. Auto-generates a temporary password.
**Role:** `admin_sekolah`
Mendaftarkan akun tenaga_pendidik untuk sekolah sendiri.

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `email` | string | Ya | — |
| `name` | string | Ya | min 3 · max 255 |

```json
{
  "email": "guru@sekolah.id",
  "name": "Guru Matematika"
}
```

##### Example Request

```python
import requests

response = requests.post(
    "http://localhost:8080/api/v1/schools/me/register-educator",
    headers={
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
    },
    json={
        "email": "guru@sekolah.id",
        "name": "Guru Matematika",
    },
)
print(response.json())
```

##### Responses

**201 — Created**

```json
{
  "message": "Akun tenaga_pendidik berhasil dibuat",
  "user": { ... },
  "temp_password": "********"
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**409 — Conflict**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 3.2.3 Onboarding dan Verifikasi Wali Murid (KYC)

> Endpoint pada subbagian ini membahas verifikasi Wali Murid dan data anak/siswa. Ini merupakan alur berbeda dari verifikasi pengajuan sekolah pada `PUT /api/v1/schools/{id}/verify`.

#### 14. Daftar Pengajuan Onboarding Pending

`GET` **`/api/v1/admin/onboarding`**

**Authentication:** Bearer token required
Returns all KYC submissions with pending status for super admin review. Use this to see Wali Murid who need verification.
Mengembalikan daftar KYC dengan status pending yang perlu diverifikasi.

##### Example Request

```python
import requests

response = requests.get(
    "http://localhost:8080/api/v1/admin/onboarding",
    headers={
        "Authorization": "Bearer <access_token>",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

```json
{
  "message": "Daftar pengajuan onboarding pending",
  "data": [ { ...KYC... } ]
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 15. Detail Onboarding Wali Murid

`GET` **`/api/v1/admin/onboarding/{user_id}`**

**Authentication:** Bearer token required
Returns complete onboarding data for a Wali Murid: user info, KYC, and all children/siswa data. Only super_admin can access.
Mengembalikan data lengkap: user, KYC, dan semua data anak/sekolah milik wali murid.

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `user_id` | path | string | Ya | User ID (Wali Murid) |

##### Example Request

```python
import requests

response = requests.get(
    "http://localhost:8080/api/v1/admin/onboarding/{user_id}",
    headers={
        "Authorization": "Bearer <access_token>",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

```json
{
  "message": "Detail onboarding",
  "user": { ... },
  "kyc": { ... },
  "children": [ { ... } ]
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**404 — Not Found**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 16. Verifikasi KYC dan Seluruh Data Anak

`PUT` **`/api/v1/admin/onboarding/{user_id}/verify`**

**Authentication:** Bearer token required
Approve or reject KYC and all student data for a Wali Murid in one request. Both KYC and children will share the same status and catatan. Only super_admin can access.
Approve atau reject KYC dan seluruh data anak milik wali murid dalam satu request. Status dan catatan akan diterapkan ke KYC dan semua children.

##### Enum Status

- `approved, rejected, pending`

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `user_id` | path | string | Ya | User ID (Wali Murid) |

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `catatan` | string | Ya | max 500 |
| `status` | string | Ya | One of: approved | rejected | pending |

```json
{
  "status": "approved",
  "catatan": "Data lengkap valid"
}
```

##### Example Request

```python
import requests

response = requests.put(
    "http://localhost:8080/api/v1/admin/onboarding/{user_id}/verify",
    headers={
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
    },
    json={
        "status": "approved",
        "catatan": "Data lengkap valid",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

```json
{
  "message": "Verifikasi onboarding berhasil",
  "kyc": { ... },
  "children": [ { ... } ]
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**404 — Not Found**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**409 — Conflict**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**503 — Service Unavailable**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 17. Verifikasi Data KYC

`PUT` **`/api/v1/admin/kyc/{id}/verify`**

**Authentication:** Bearer token required
Approve or reject KYC submission by a Wali Murid. Only super_admin can access.

##### Enum Status

- `approved, rejected, pending`

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | Ya | KYC ID |

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `catatan` | string | Ya | max 500 |
| `status` | string | Ya | One of: approved | rejected | pending |

```json
{
  "status": "approved",
  "catatan": "Data valid, diterima"
}
```

##### Example Request

```python
import requests

response = requests.put(
    "http://localhost:8080/api/v1/admin/kyc/{id}/verify",
    headers={
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
    },
    json={
        "status": "approved",
        "catatan": "Data valid, diterima",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

```json
{}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**409 — Conflict**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**503 — Service Unavailable**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 18. Verifikasi Data Siswa

`PUT` **`/api/v1/admin/students/{id}/verify`**

**Authentication:** Bearer token required
Approve or reject student data submission by a Wali Murid. Only super_admin can access.

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | Ya | SiswaData ID |

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `catatan` | string | Ya | max 500 |
| `status` | string | Ya | One of: approved | rejected | pending |

```json
{
  "status": "approved",
  "catatan": "Data anak valid"
}
```

##### Example Request

```python
import requests

response = requests.put(
    "http://localhost:8080/api/v1/admin/students/{id}/verify",
    headers={
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
    },
    json={
        "status": "approved",
        "catatan": "Data anak valid",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

```json
{}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**409 — Conflict**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**503 — Service Unavailable**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

## C. School Invitation & Registration

### 3.3 School Invitation & Registration

#### 19. Validasi Token Undangan Sekolah

`GET` **`/api/v1/schools/invitation/validate`**

**Authentication:** No authentication required
Endpoint tanpa autentikasi untuk memvalidasi invitation token satu kali sebelum menampilkan form registrasi.
Tanpa autentikasi.

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `token` | query | string | Ya | Invitation token |

##### Example Request

```bash
curl -X GET 'http://localhost:8080/api/v1/schools/invitation/validate?token=string'
```

##### Responses

**200 — OK**

```json
{
  "valid": true,
  "email": "sekolah.baru@simas.id",
  "name": "Admin Sekolah Baru",
  "expires_at": "2026-12-08T00:00:00Z"
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 20. Registrasi Sekolah melalui Undangan

`POST` **`/api/v1/schools/invitation/register`**

**Authentication:** No authentication required
Validates invitation, stores pending registration, and sends a 6-character OTP to the email. Account is created after OTP verification.
Tanpa autentikasi.
Langkah 1: kirim data registrasi + persetujuan. Backend memvalidasi invitation, menyimpan data sementara di Redis, lalu mengirim OTP 6 karakter alfanumerik ke email. Akun admin_sekolah belum dibuat sampai OTP diverifikasi.

##### Keterangan Field
Field	Tipe	Wajib	Keterangan
token	string	Ya	Invitation token
email	string	Ya	Harus sama dengan email undangan
password	string	Ya	Min 8 karakter
school_name	string	Ya	Nama sekolah, min 3 max 255
no_whatsapp	string	Ya	Nomor telepon/WhatsApp aktif, min 9 max 15. Format 08xxx, 8xxx, atau +62xxx dinormalisasi ke 62xxx
pernyataan_perwakilan	boolean	Ya	"Saya menyatakan dengan sungguh-sungguh bahwa saya adalah perwakilan resmi yang didelegasikan untuk mengelola sistem SIMAS". Harus true
setuju_syarat_ketentuan	boolean	Ya	"Menyetujui Syarat & Ketentuan Layanan serta Kebijakan Perlindungan Informasi SIMAS". Harus true

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `email` | string | Ya | — |
| `no_whatsapp` | string | Ya | min 9 · max 15 |
| `password` | string | Ya | min 8 |
| `pernyataan_perwakilan` | boolean | Ya | — |
| `school_name` | string | Ya | min 3 · max 255 |
| `setuju_syarat_ketentuan` | boolean | Ya | — |
| `token` | string | Ya | — |

```json
{
  "token": "<invitation_token>",
  "email": "sekolah.baru@simas.id",
  "password": "********",
  "school_name": "SD Negeri 1 Baru",
  "no_whatsapp": "081234567890",
  "pernyataan_perwakilan": true,
  "setuju_syarat_ketentuan": true
}
```

##### Example Request

```python
import requests

response = requests.post(
    "http://localhost:8080/api/v1/schools/invitation/register",
    headers={
        "Content-Type": "application/json",
    },
    json={
        "token": "<invitation_token>",
        "email": "sekolah.baru@simas.id",
        "password": "********",
        "school_name": "SD Negeri 1 Baru",
        "no_whatsapp": "081234567890",
        "pernyataan_perwakilan": True,
        "setuju_syarat_ketentuan": True,
    },
)
print(response.json())
```

##### Responses

**201 — Created**

*Response model: `RegisterResponse`*

```json
{
  "message": "verification_code_sent",
  "email": "sekolah.baru@simas.id",
  "expires_in": 180
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**409 — Conflict**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 21. Verifikasi OTP Registrasi Sekolah

`POST` **`/api/v1/schools/invitation/verify-otp`**

**Authentication:** No authentication required
Verifies the OTP sent during registration and creates the admin_sekolah account.
Tanpa autentikasi, rate limit: verify_otp.
Setelah OTP valid, akun admin_sekolah dibuat, invitation di-consume, dan session dikembalikan.

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `email` | string | Ya | — |
| `otp_code` | string | Ya | — |

```json
{
  "email": "sekolah.baru@simas.id",
  "otp_code": "A3B9C1"
}
```

##### Example Request

```python
import requests

response = requests.post(
    "http://localhost:8080/api/v1/schools/invitation/verify-otp",
    headers={
        "Content-Type": "application/json",
    },
    json={
        "email": "sekolah.baru@simas.id",
        "otp_code": "A3B9C1",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

*Response model: `SessionResponse`*

```json
{
  "account_status": "active",
  "onboarding_status": "need_sekolah_data",
  "access_token": "...",
  "refresh_token": "...",
  "expires_in": 900,
  "user": {
    "id": "uuid",
    "email": "sekolah.baru@simas.id",
    "name": "SD Negeri 1 Baru",
    "no_whatsapp": "6281234567890",
    "role": "admin_sekolah"
  }
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 22. Kirim Ulang OTP Registrasi Sekolah

`POST` **`/api/v1/schools/invitation/resend-otp`**

**Authentication:** No authentication required
Resends the OTP if a pending school registration exists for the email.
Tanpa autentikasi, rate limit: resend_otp.

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `email` | string | Ya | — |

```json
{
  "email": "sekolah.baru@simas.id"
}
```

##### Example Request

```python
import requests

response = requests.post(
    "http://localhost:8080/api/v1/schools/invitation/resend-otp",
    headers={
        "Content-Type": "application/json",
    },
    json={
        "email": "sekolah.baru@simas.id",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

```json
{
  "message": "verification_code_sent",
  "email": "sekolah.baru@simas.id",
  "expires_in": 180
}
```

**429 — Too Many Requests**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

## D. Wilayah (Master Data)

### 3.4 School Profile & Onboarding

#### 23. Submit Data dan Dokumen Sekolah

`POST` **`/api/v1/schools/me/data`**

**Authentication:** Bearer token required
Authenticated admin_sekolah submits school profile, legal documents, logo, and building photo. All fields and files are required. Blank or whitespace-only text, and non-numeric latitude, longitude, jumlah_siswa or jumlah_pendidik, return 400 invalid_request. Returns 503 storage_unavailable when object storage is down.
**Role:** `admin_sekolah`
Mengisi data sekolah setelah registrasi dari invitation. Endpoint menerima multipart/form-data.

##### Form Fields

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `nama` | form | text | Ya | — |
| `jenjang` | form | text | Ya | enum: sd_mi, smp_mts, sma_smk_ma_mak |
| `email` | form | text | Ya | — |
| `npsn` | form | text | Ya | — |
| `alamat` | form | text | Ya | — |
| `provinsi_id` | form | text | Ya | divalidasi |
| `kabupaten_kota_id` | form | text | Ya | divalidasi |
| `kecamatan_id` | form | text | Ya | divalidasi |
| `desa_id` | form | text | Ya | divalidasi |
| `kode_pos` | form | text | Ya | — |
| `latitude` | form | text | Ya | float |
| `longitude` | form | text | Ya | float |
| `telepon` | form | text | Ya | — |
| `website` | form | text | Ya | — |
| `yayasan` | form | text | Ya | — |
| `kepala_sekolah_nama` | form | text | Ya | — |
| `kepala_sekolah_nip` | form | text | Ya | — |
| `jumlah_siswa` | form | text | Ya | integer |
| `jumlah_pendidik` | form | text | Ya | integer |
| `tanggal_berdiri` | form | text | Ya | DD-MM-YYYY |
| `sk_pendirian` | form | text | Ya | — |
| `akta_pendirian` | form | file | Tidak disebutkan | PDF |
| `nib` | form | file | Tidak disebutkan | PDF |
| `sk_pendirian` | form | file | Tidak disebutkan | PDF |
| `siop` | form | file | Tidak disebutkan | PDF |

##### Validasi Kode Wilayah
Field provinsi_id, kabupaten_kota_id, kecamatan_id, dan desa_id divalidasi ke API wilayah (default https://wilayah.id, dapat diarahkan ke self-hosted via env WILAYAH_API_BASE_URL). Validasi mencakup:

- Level kode — provinsi xx, kabupaten/kota xx.yy, kecamatan xx.yy.zz, desa/kelurahan xx.yy.zz.nnnn.

- Existence — kode harus ada di data wilayah.

- Hierarki — jika parent dan child dikirim, kode child harus berada di bawah parent.
- Kode wilayah harus diambil dari dropdown yang bersumber dari endpoint /api/v1/regions/*, bukan diisi asal.
6.4.1 Endpoint Wilayah (Publik)

| Method | Path | Query | Deskripsi |
|---|---|---|---|
| GET | /api/v1/regions/provinces | — | Semua provinsi |
| GET | /api/v1/regions/regencies | parent_id (kode provinsi) | Kabupaten/kota |
| GET | /api/v1/regions/districts | parent_id (kode kabupaten/kota) | Kecamatan |
| GET | /api/v1/regions/villages | parent_id (kode kecamatan) | Desa/kelurahan |
Contoh:
GET /api/v1/regions/provinces
GET /api/v1/regions/regencies?parent_id=32
GET /api/v1/regions/districts?parent_id=32.75
GET /api/v1/regions/villages?parent_id=32.75.01

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `nama` | form | string | Ya | Nama sekolah |
| `npsn` | form | string | Ya | NPSN |
| `jenjang` | form | string | Ya | Jenjang: sd_mi, smp_mts, sma_smk_ma_mak |
| `alamat` | form | string | Ya | Alamat |
| `provinsi_id` | form | string | Ya | ID Provinsi |
| `kabupaten_kota_id` | form | string | Ya | ID Kabupaten/Kota |
| `kecamatan_id` | form | string | Ya | ID Kecamatan |
| `desa_id` | form | string | Ya | ID Desa |
| `kode_pos` | form | string | Ya | Kode pos |
| `latitude` | form | number | Ya | Latitude |
| `longitude` | form | number | Ya | Longitude |
| `telepon` | form | string | Ya | Telepon |
| `website` | form | string | Ya | Website |
| `yayasan` | form | string | Ya | Yayasan |
| `kepala_sekolah_nama` | form | string | Ya | Nama kepala sekolah |
| `kepala_sekolah_nip` | form | string | Ya | NIP kepala sekolah |
| `jumlah_siswa` | form | integer | Ya | Jumlah siswa saat ini |
| `jumlah_pendidik` | form | integer | Ya | Jumlah pendidik saat ini |
| `tanggal_berdiri` | form | string | Ya | Tanggal berdiri (DD-MM-YYYY) |
| `sk_pendirian` | form | string | Ya | Nomor SK pendirian |
| `akta_pendirian` | form | file | Ya | Akta Pendirian (PDF, max 3MB) |
| `nib` | form | file | Ya | NIB (PDF, max 3MB) |
| `sk_pendirian_file` | form | file | Ya | SK Pendirian (PDF, max 3MB) |
| `siop` | form | file | Ya | SIOP (PDF, max 3MB) |
| `logo` | form | file | Ya | Logo sekolah (JPG/PNG, max 2MB) |
| `foto_gedung` | form | file | Ya | Foto gedung sekolah (JPG/PNG, max 2MB) |

##### Example Request

```python
import requests

response = requests.post(
    "http://localhost:8080/api/v1/schools/me/data",
    headers={
        "Authorization": "Bearer <access_token>",
    },
    data={
        "nama": "string",
        "npsn": "string",
        "jenjang": "string",
        "alamat": "string",
        "provinsi_id": "string",
        "kabupaten_kota_id": "string",
        "kecamatan_id": "string",
        "desa_id": "string",
        "kode_pos": "string",
        "latitude": "1",
        "longitude": "1",
        "telepon": "string",
        "website": "string",
        "yayasan": "string",
        "kepala_sekolah_nama": "string",
        "kepala_sekolah_nip": "string",
        "jumlah_siswa": "1",
        "jumlah_pendidik": "1",
        "tanggal_berdiri": "string",
        "sk_pendirian": "string",
    },
    files={
        "akta_pendirian": open("./file", "rb"),
        "nib": open("./file", "rb"),
        "sk_pendirian_file": open("./file", "rb"),
        "siop": open("./file", "rb"),
        "logo": open("./file", "rb"),
        "foto_gedung": open("./file", "rb"),
    },
)
print(response.json())
```

##### Responses

**200 — Response example (label tidak tersedia di sumber)**

```json
{
  "data": [
    { "code": "32.75", "name": "Kota Bekasi" }
  ]
}
```

**201 — Created**

*Response model: `Sekolah`*

```json
{
  "admin_sekolah_id": "string",
  "akta_pendirian_url": "string",
  "alamat": "string",
  "created_at": "string",
  "desa_id": "string",
  "email": "user@example.com",
  "foto_gedung_url": "string",
  "id": "string",
  "jenjang": "string",
  "jumlah_pendidik": 1,
  "jumlah_siswa": 1,
  "kabupaten_kota_id": "string",
  "kecamatan_id": "string",
  "kepala_sekolah_nama": "string",
  "kepala_sekolah_nip": "string",
  "kode_pos": "string",
  "latitude": 1,
  "logo_url": "string",
  "longitude": 1,
  "nama": "string",
  "nib_url": "string",
  "npsn": "string",
  "provinsi_id": "string",
  "siop_url": "string",
  "sk_pendirian": "string",
  "sk_pendirian_url": "string",
  "status": "string",
  "tanggal_berdiri": "string",
  "telepon": "string",
  "tracking_code": "string",
  "updated_at": "string",
  "website": "string",
  "yayasan": "string"
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**503 — Service Unavailable**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 24. Daftar Jenjang Pendidikan

`GET` **`/api/v1/schools/levels`**

**Authentication:** No authentication required
Endpoint tanpa autentikasi untuk mendapatkan daftar jenjang pendidikan.
Tanpa autentikasi. Master data jenjang.

##### Example Request

```python
import requests

response = requests.get(
    "http://localhost:8080/api/v1/schools/levels",
)
print(response.json())
```

##### Responses

**200 — OK**

```json
[
  { "id": "sd_mi", "nama": "SD / MI" },
  { "id": "smp_mts", "nama": "SMP / MTS" },
  { "id": "sma_smk_ma_mak", "nama": "SMA / SMK / MA / MAK" }
]
```

#### 25. Lihat Data Sekolah Milik Admin

`GET` **`/api/v1/schools/me`**

**Authentication:** Bearer token required
Admin Sekolah melihat data sekolahnya sendiri.
**Role:** `admin_sekolah`

##### Example Request

```python
import requests

response = requests.get(
    "http://localhost:8080/api/v1/schools/me",
    headers={
        "Authorization": "Bearer <access_token>",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

*Response model: `Sekolah`*

```json
{
  "admin_sekolah_id": "string",
  "akta_pendirian_url": "string",
  "alamat": "string",
  "created_at": "string",
  "desa_id": "string",
  "email": "user@example.com",
  "foto_gedung_url": "string",
  "id": "string",
  "jenjang": "string",
  "jumlah_pendidik": 1,
  "jumlah_siswa": 1,
  "kabupaten_kota_id": "string",
  "kecamatan_id": "string",
  "kepala_sekolah_nama": "string",
  "kepala_sekolah_nip": "string",
  "kode_pos": "string",
  "latitude": 1,
  "logo_url": "string",
  "longitude": 1,
  "nama": "string",
  "nib_url": "string",
  "npsn": "string",
  "provinsi_id": "string",
  "siop_url": "string",
  "sk_pendirian": "string",
  "sk_pendirian_url": "string",
  "status": "string",
  "tanggal_berdiri": "string",
  "telepon": "string",
  "tracking_code": "string",
  "updated_at": "string",
  "website": "string",
  "yayasan": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 26. Perbarui Data Sekolah Milik Admin

`PUT` **`/api/v1/schools/me`**

**Authentication:** Bearer token required
Admin Sekolah update data dasar sekolah (alamat, telepon, website, logo, koordinat).
**Role:** `admin_sekolah`

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `alamat` | string | Ya | max 1000 |
| `desa_id` | string | Ya | max 50 |
| `jenjang` | string | Ya | One of: sd_mi | smp_mts | sma_smk_ma_mak |
| `kabupaten_kota_id` | string | Ya | max 50 |
| `kecamatan_id` | string | Ya | max 50 |
| `kepala_sekolah_nama` | string | Ya | max 255 |
| `kepala_sekolah_nip` | string | Ya | max 30 |
| `kode_pos` | string | Ya | max 10 |
| `latitude` | number | Ya | — |
| `logo_url` | string | Ya | — |
| `longitude` | number | Ya | — |
| `nama` | string | Ya | — |
| `npsn` | string | Ya | — |
| `provinsi_id` | string | Ya | max 50 |
| `sk_pendirian` | string | Ya | max 100 |
| `tanggal_berdiri` | string | Ya | — |
| `telepon` | string | Ya | max 20 |
| `website` | string | Ya | max 255 |
| `yayasan` | string | Ya | max 255 semua field wajib |

```json
{
  "nama": "SD Negeri 1 Update",
  "npsn": "12345678",
  "jenjang": "sd_mi",
  "alamat": "Jl. Pendidikan No. 1",
  "provinsi_id": "31",
  "kabupaten_kota_id": "31.71",
  "kecamatan_id": "31.71.01",
  "desa_id": "31.71.01.1001",
  "kode_pos": "10110",
  "latitude": -6.2088,
  "longitude": 106.8456,
  "telepon": "081234567890",
  "website": "https://sekolah.sch.id",
  "logo_url": "https://cdn.simas.id/logo.png",
  "yayasan": "Yayasan Pendidikan",
  "kepala_sekolah_nama": "Budi Santoso",
  "kepala_sekolah_nip": "198501152009011001",
  "tanggal_berdiri": "01-01-2000",
  "sk_pendirian": "SK/001/2000"
}
```

##### Example Request

```python
import requests

response = requests.put(
    "http://localhost:8080/api/v1/schools/me",
    headers={
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
    },
    json={
        "nama": "SD Negeri 1 Update",
        "npsn": "12345678",
        "jenjang": "sd_mi",
        "alamat": "Jl. Pendidikan No. 1",
        "provinsi_id": "31",
        "kabupaten_kota_id": "31.71",
        "kecamatan_id": "31.71.01",
        "desa_id": "31.71.01.1001",
        "kode_pos": "10110",
        "latitude": -6.2088,
        "longitude": 106.8456,
        "telepon": "081234567890",
        "website": "https://sekolah.sch.id",
        "logo_url": "https://cdn.simas.id/logo.png",
        "yayasan": "Yayasan Pendidikan",
        "kepala_sekolah_nama": "Budi Santoso",
        "kepala_sekolah_nip": "198501152009011001",
        "tanggal_berdiri": "01-01-2000",
        "sk_pendirian": "SK/001/2000",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

*Response model: `Sekolah`*

```json
{
  "admin_sekolah_id": "string",
  "akta_pendirian_url": "string",
  "alamat": "string",
  "created_at": "string",
  "desa_id": "string",
  "email": "user@example.com",
  "foto_gedung_url": "string",
  "id": "string",
  "jenjang": "string",
  "jumlah_pendidik": 1,
  "jumlah_siswa": 1,
  "kabupaten_kota_id": "string",
  "kecamatan_id": "string",
  "kepala_sekolah_nama": "string",
  "kepala_sekolah_nip": "string",
  "kode_pos": "string",
  "latitude": 1,
  "logo_url": "string",
  "longitude": 1,
  "nama": "string",
  "nib_url": "string",
  "npsn": "string",
  "provinsi_id": "string",
  "siop_url": "string",
  "sk_pendirian": "string",
  "sk_pendirian_url": "string",
  "status": "string",
  "tanggal_berdiri": "string",
  "telepon": "string",
  "tracking_code": "string",
  "updated_at": "string",
  "website": "string",
  "yayasan": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 27. Pengajuan Ulang Sekolah setelah Ditolak

`POST` **`/api/v1/schools/me/resubmit`**

**Authentication:** Bearer token required
Admin Sekolah mengajukan ulang setelah status ditolak. Status kembali ke pengajuan, dokumen harus diupload ulang.
**Role:** `admin_sekolah`
Hanya untuk sekolah dengan status ditolak. Status kembali ke pengajuan, dokumen harus diupload ulang.

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `alamat` | string | Ya | max 1000 |
| `desa_id` | string | Ya | max 50 |
| `email` | string | Ya | max 255 |
| `jenjang` | string | Ya | One of: sd_mi | smp_mts | sma_smk_ma_mak |
| `jumlah_pendidik` | integer | Ya | min 0 |
| `jumlah_siswa` | integer | Ya | min 0 |
| `kabupaten_kota_id` | string | Ya | max 50 |
| `kecamatan_id` | string | Ya | max 50 |
| `kepala_sekolah_nama` | string | Ya | max 255 |
| `kepala_sekolah_nip` | string | Ya | max 30 |
| `kode_pos` | string | Ya | max 10 |
| `latitude` | number | Ya | — |
| `longitude` | number | Ya | — |
| `nama` | string | Ya | max 255 |
| `npsn` | string | Ya | — |
| `provinsi_id` | string | Ya | max 50 |
| `sk_pendirian` | string | Ya | max 100 |
| `tanggal_berdiri` | string | Ya | — |
| `telepon` | string | Ya | max 20 |
| `website` | string | Ya | max 255 |
| `yayasan` | string | Ya | max 255 |

```json
{
  "alamat": "string",
  "desa_id": "string",
  "email": "user@example.com",
  "jenjang": "sd_mi",
  "jumlah_pendidik": 0,
  "jumlah_siswa": 0,
  "kabupaten_kota_id": "string",
  "kecamatan_id": "string",
  "kepala_sekolah_nama": "string",
  "kepala_sekolah_nip": "string",
  "kode_pos": "string",
  "latitude": 1,
  "longitude": 1,
  "nama": "string",
  "npsn": "string",
  "provinsi_id": "string",
  "sk_pendirian": "string",
  "tanggal_berdiri": "string",
  "telepon": "string",
  "website": "string",
  "yayasan": "string"
}
```

##### Example Request

```python
import requests

response = requests.post(
    "http://localhost:8080/api/v1/schools/me/resubmit",
    headers={
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
    },
    json={
        "alamat": "string",
        "desa_id": "string",
        "email": "user@example.com",
        "jenjang": "sd_mi",
        "jumlah_pendidik": 0,
        "jumlah_siswa": 0,
        "kabupaten_kota_id": "string",
        "kecamatan_id": "string",
        "kepala_sekolah_nama": "string",
        "kepala_sekolah_nip": "string",
        "kode_pos": "string",
        "latitude": 1,
        "longitude": 1,
        "nama": "string",
        "npsn": "string",
        "provinsi_id": "string",
        "sk_pendirian": "string",
        "tanggal_berdiri": "string",
        "telepon": "string",
        "website": "string",
        "yayasan": "string",
    },
)
print(response.json())
```

##### Responses

**200 — {id, tracking_code, status}**

```json
{
  "id": "...",
  "tracking_code": "SKL-20260915-A1B2",
  "status": "pengajuan",
  "status_label": "Pengajuan Diterima",
  "message": "Pengajuan ulang berhasil. Silakan submit data & dokumen sekolah di endpoint /api/v1/schools/me/data"
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**409 — Conflict**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

## F. Tenaga Pendidik

> **Status sumber:** hanya tercantum pada kontrak sebelumnya; tidak muncul dalam enam file BE terbaru. Konfirmasi ulang ke BE sebelum menganggapnya sebagai kontrak aktif.

#### 28. Progress Review Sekolah

`GET` **`/api/v1/schools/me/progress`**

Returns current school submission and state logs for admin_sekolah.

Mengembalikan data sekolah dan audit state logs.
| Properti | Nilai |
|---|---|
| Autentikasi | Bearer token wajib |
| Role | `admin_sekolah` |
| Request Body | `Tidak ada request body yang dicantumkan` |

**Status Response HTTP**
| Status HTTP | Keterangan | Schema Response |
|---:|---|---|
| `200` | OK | `map` |
| `401` | Unauthorized | `ErrorResponse` |
| `404` | Not Found | `ErrorResponse` |

**Contoh Response — 200 OK**

```json
{}
```

**Contoh Response — 404 Not Found**

```json
{
  "code": "string",
  "message": "string"
}
```

### 3.5 Wilayah (Master Data)

#### 29. Daftar Kecamatan berdasarkan Kabupaten/Kota

`GET` **`/api/v1/regions/districts`**

**Authentication:** No authentication required

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `parent_id` | query | string | Ya | Kode kabupaten/kota |

##### Example Request

```python
import requests

response = requests.get(
    "http://localhost:8080/api/v1/regions/districts?parent_id=string",
)
print(response.json())
```

##### Responses

**200 — OK**

```json
{}
```

#### 30. Daftar Provinsi

`GET` **`/api/v1/regions/provinces`**

**Authentication:** No authentication required

##### Example Request

```python
import requests

response = requests.get(
    "http://localhost:8080/api/v1/regions/provinces",
)
print(response.json())
```

##### Responses

**200 — OK**

```json
{}
```

#### 31. Daftar Kabupaten/Kota berdasarkan Provinsi

`GET` **`/api/v1/regions/regencies`**

**Authentication:** No authentication required

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `parent_id` | query | string | Ya | Kode provinsi |

##### Example Request

```python
import requests

response = requests.get(
    "http://localhost:8080/api/v1/regions/regencies?parent_id=string",
)
print(response.json())
```

##### Responses

**200 — OK**

```json
{}
```

#### 32. Daftar Desa/Kelurahan berdasarkan Kecamatan

`GET` **`/api/v1/regions/villages`**

**Authentication:** No authentication required

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `parent_id` | query | string | Ya | Kode kecamatan |

##### Example Request

```python
import requests

response = requests.get(
    "http://localhost:8080/api/v1/regions/villages?parent_id=string",
)
print(response.json())
```

##### Responses

**200 — OK**

```json
{}
```

## E. School Profile & Onboarding

### 3.6 Tenaga Pendidik & Jadwal Mengajar

#### 33. Tambah Tenaga Pendidik

`POST` **`/api/v1/schools/me/educators`**

**Authentication:** Bearer token required
Admin Sekolah menambahkan tenaga pendidik baru. Mengembalikan data pendidik dan password sementara.
**Role:** `admin_sekolah`

##### Enum Validasi

- jenis_kelamin: `laki_laki, perempuan`
- kewarganegaraan: `WNI, WNA`
- status_kepegawaian: `pns, ptt, honorer`
- jabatan: `guru_mata_pelajaran, wali_kelas, kepala_sekolah, staff_tu`

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `agama` | string | Ya | max 20 |
| `alamat` | string | Ya | max 1000 |
| `email` | string | Ya | max 255 |
| `is_wali_kelas` | boolean | Ya | — |
| `jabatan` | string | Ya | One of: guru_mata_pelajaran | wali_kelas | kepala_sekolah | staff_tu |
| `jenis_kelamin` | string | Ya | One of: laki_laki | perempuan |
| `kelas_yang_diampu` | string | Ya | max 100 |
| `kewarganegaraan` | string | Ya | One of: WNI | WNA |
| `mata_pelajaran` | string | Ya | max 100 |
| `nama_lengkap` | string | Ya | max 255 |
| `nip` | string | Ya | max 30 |
| `no_telepon` | string | Ya | max 20 |
| `nuptk` | string | Ya | max 30 |
| `status_kepegawaian` | string | Ya | One of: pns | ptt | honorer |
| `tanggal_lahir` | string | Ya | — |
| `tempat_lahir` | string | Ya | max 100 |

```json
{
  "nip": "198501152009011001",
  "nuptk": "1234567890123456",
  "nama_lengkap": "Guru Matematika",
  "is_wali_kelas": true,
  "jenis_kelamin": "perempuan",
  "tempat_lahir": "Bandung",
  "tanggal_lahir": "1985-01-15",
  "agama": "islam",
  "alamat": "Jl. Pendidikan No. 1",
  "no_telepon": "081234567891",
  "email": "guru@sekolah.id",
  "kewarganegaraan": "WNI",
  "status_kepegawaian": "pns",
  "jabatan": "guru_mata_pelajaran",
  "mata_pelajaran": "Matematika",
  "kelas_yang_diampu": "Kelas 5A, 5B"
}
```

##### Example Request

```python
import requests

response = requests.post(
    "http://localhost:8080/api/v1/schools/me/educators",
    headers={
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
    },
    json={
        "nip": "198501152009011001",
        "nuptk": "1234567890123456",
        "nama_lengkap": "Guru Matematika",
        "is_wali_kelas": True,
        "jenis_kelamin": "perempuan",
        "tempat_lahir": "Bandung",
        "tanggal_lahir": "1985-01-15",
        "agama": "islam",
        "alamat": "Jl. Pendidikan No. 1",
        "no_telepon": "081234567891",
        "email": "guru@sekolah.id",
        "kewarganegaraan": "WNI",
        "status_kepegawaian": "pns",
        "jabatan": "guru_mata_pelajaran",
        "mata_pelajaran": "Matematika",
        "kelas_yang_diampu": "Kelas 5A, 5B",
    },
)
print(response.json())
```

##### Responses

**201 — Created**

```json
{
  "pendidik": { ... },
  "temp_password": "********"
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**409 — Conflict**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 34. Daftar Tenaga Pendidik di Sekolah

`GET` **`/api/v1/schools/me/educators`**

**Authentication:** Bearer token required
Admin Sekolah melihat daftar tenaga pendidik milik sekolahnya dengan filter status, jabatan, dan pencarian.
**Role:** `admin_sekolah`

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `status` | query | string | Tidak disebutkan | Filter status: aktif, nonaktif, cuti |
| `jabatan` | query | string | Tidak disebutkan | Filter jabatan |
| `search` | query | string | Tidak disebutkan | Kata kunci pencarian |
| `page` | query | integer | Tidak disebutkan | Halaman default 1 |
| `limit` | query | integer | Tidak disebutkan | Jumlah per halaman default 20 |

##### Example Request

```python
import requests

response = requests.get(
    "http://localhost:8080/api/v1/schools/me/educators",
    headers={
        "Authorization": "Bearer <access_token>",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

```json
{}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 35. Detail Tenaga Pendidik

`GET` **`/api/v1/schools/me/educators/{id}`**

**Authentication:** Bearer token required
Admin Sekolah melihat detail tenaga pendidik berdasarkan ID.
**Role:** `admin_sekolah`

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | Ya | Pendidik ID |

##### Example Request

```python
import requests

response = requests.get(
    "http://localhost:8080/api/v1/schools/me/educators/{id}",
    headers={
        "Authorization": "Bearer <access_token>",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

*Response model: `Pendidik`*

```json
{
  "agama": "string",
  "alamat": "string",
  "created_at": "string",
  "email": "user@example.com",
  "foto_url": "string",
  "id": "string",
  "is_wali_kelas": true,
  "jabatan": "string",
  "jenis_kelamin": "string",
  "kelas_yang_diampu": "string",
  "kewarganegaraan": "string",
  "mata_pelajaran": "string",
  "nama_lengkap": "string",
  "nip": "string",
  "no_telepon": "string",
  "nuptk": "string",
  "sekolah_id": "string",
  "status": "string",
  "status_kepegawaian": "string",
  "tanggal_lahir": "string",
  "tempat_lahir": "string",
  "updated_at": "string",
  "user_id": "string"
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**404 — Not Found**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 36. Perbarui Data Tenaga Pendidik

`PUT` **`/api/v1/schools/me/educators/{id}`**

**Authentication:** Bearer token required
Admin Sekolah memperbarui data tenaga pendidik.
**Role:** `admin_sekolah`

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | Ya | Pendidik ID |

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `agama` | string | Ya | max 20 |
| `alamat` | string | Ya | max 1000 |
| `foto_url` | string | Ya | — |
| `is_wali_kelas` | boolean | Ya | — |
| `jabatan` | string | Ya | One of: guru_mata_pelajaran | wali_kelas | kepala_sekolah | staff_tu |
| `jenis_kelamin` | string | Ya | One of: laki_laki | perempuan |
| `kelas_yang_diampu` | string | Ya | max 100 |
| `kewarganegaraan` | string | Ya | One of: WNI | WNA |
| `mata_pelajaran` | string | Ya | max 100 |
| `nama_lengkap` | string | Ya | — |
| `no_telepon` | string | Ya | max 20 |
| `status_kepegawaian` | string | Ya | One of: pns | ptt | honorer |
| `tanggal_lahir` | string | Ya | — |
| `tempat_lahir` | string | Ya | max 100 semua field wajib |

```json
{
  "nama_lengkap": "Guru Update",
  "is_wali_kelas": false,
  "jenis_kelamin": "perempuan",
  "tempat_lahir": "Bandung",
  "tanggal_lahir": "1985-01-15",
  "agama": "islam",
  "alamat": "Jl. Pendidikan No. 1",
  "no_telepon": "081234567892",
  "kewarganegaraan": "WNI",
  "status_kepegawaian": "pns",
  "jabatan": "guru_mata_pelajaran",
  "mata_pelajaran": "Matematika",
  "kelas_yang_diampu": "Kelas 5A, 5B",
  "foto_url": "https://cdn.simas.id/foto.jpg"
}
```

##### Example Request

```python
import requests

response = requests.put(
    "http://localhost:8080/api/v1/schools/me/educators/{id}",
    headers={
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
    },
    json={
        "nama_lengkap": "Guru Update",
        "is_wali_kelas": False,
        "jenis_kelamin": "perempuan",
        "tempat_lahir": "Bandung",
        "tanggal_lahir": "1985-01-15",
        "agama": "islam",
        "alamat": "Jl. Pendidikan No. 1",
        "no_telepon": "081234567892",
        "kewarganegaraan": "WNI",
        "status_kepegawaian": "pns",
        "jabatan": "guru_mata_pelajaran",
        "mata_pelajaran": "Matematika",
        "kelas_yang_diampu": "Kelas 5A, 5B",
        "foto_url": "https://cdn.simas.id/foto.jpg",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

*Response model: `Pendidik`*

```json
{
  "agama": "string",
  "alamat": "string",
  "created_at": "string",
  "email": "user@example.com",
  "foto_url": "string",
  "id": "string",
  "is_wali_kelas": true,
  "jabatan": "string",
  "jenis_kelamin": "string",
  "kelas_yang_diampu": "string",
  "kewarganegaraan": "string",
  "mata_pelajaran": "string",
  "nama_lengkap": "string",
  "nip": "string",
  "no_telepon": "string",
  "nuptk": "string",
  "sekolah_id": "string",
  "status": "string",
  "status_kepegawaian": "string",
  "tanggal_lahir": "string",
  "tempat_lahir": "string",
  "updated_at": "string",
  "user_id": "string"
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**404 — Not Found**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 37. Perbarui Status Tenaga Pendidik

`PUT` **`/api/v1/schools/me/educators/{id}/status`**

**Authentication:** Bearer token required
Admin Sekolah mengubah status tenaga pendidik (aktif/nonaktif/cuti) dengan catatan opsional.
**Role:** `admin_sekolah`

##### Enum Status

- `aktif`
- `nonaktif`
- `cuti`

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | Ya | Pendidik ID |

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `alasan` | string | Ya | max 500 |
| `status` | string | Ya | One of: aktif | nonaktif | cuti |

```json
{
  "status": "nonaktif",
  "alasan": "Mutasi ke sekolah lain"
}
```

##### Example Request

```python
import requests

response = requests.put(
    "http://localhost:8080/api/v1/schools/me/educators/{id}/status",
    headers={
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
    },
    json={
        "status": "nonaktif",
        "alasan": "Mutasi ke sekolah lain",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

*Response model: `Pendidik`*

```json
{
  "agama": "string",
  "alamat": "string",
  "created_at": "string",
  "email": "user@example.com",
  "foto_url": "string",
  "id": "string",
  "is_wali_kelas": true,
  "jabatan": "string",
  "jenis_kelamin": "string",
  "kelas_yang_diampu": "string",
  "kewarganegaraan": "string",
  "mata_pelajaran": "string",
  "nama_lengkap": "string",
  "nip": "string",
  "no_telepon": "string",
  "nuptk": "string",
  "sekolah_id": "string",
  "status": "string",
  "status_kepegawaian": "string",
  "tanggal_lahir": "string",
  "tempat_lahir": "string",
  "updated_at": "string",
  "user_id": "string"
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**404 — Not Found**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 38. Tambah Jadwal Mengajar

`POST` **`/api/v1/schools/me/educators/{id}/schedules`**

**Authentication:** Bearer token required
Admin Sekolah menambahkan jadwal mengajar untuk tenaga pendidik.
**Role:** `admin_sekolah`
Enum Hari
senin, selasa, rabu, kamis, jumat, sabtu, minggu

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | Ya | Pendidik ID |

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `hari` | string | Ya | One of seninselasarabukamisjumatsabtuminggu |
| `jam_mulai` | string | Ya | — |
| `jam_selesai` | string | Ya | — |
| `kelas_id` | string | Ya | — |
| `mapel_id` | string | Ya | — |
| `semester` | string | Ya | max 20 |
| `tahun_ajaran` | string | Ya | max 20 |

```json
{
  "hari": "senin",
  "jam_mulai": "07:30",
  "jam_selesai": "09:00",
  "kelas_id": "...",
  "mapel_id": "...",
  "semester": "Ganjil 2026",
  "tahun_ajaran": "2026/2027"
}
```

##### Example Request

```python
import requests

response = requests.post(
    "http://localhost:8080/api/v1/schools/me/educators/{id}/schedules",
    headers={
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
    },
    json={
        "hari": "senin",
        "jam_mulai": "07:30",
        "jam_selesai": "09:00",
        "kelas_id": "...",
        "mapel_id": "...",
        "semester": "Ganjil 2026",
        "tahun_ajaran": "2026/2027",
    },
)
print(response.json())
```

##### Responses

**201 — Created**
PendidikJadwal

```json
{
  "created_at": "string",
  "hari": "string",
  "id": "string",
  "jam_mulai": "string",
  "jam_selesai": "string",
  "kelas_id": "string",
  "mapel_id": "string",
  "pendidik_id": "string",
  "sekolah_id": "string",
  "semester": "string",
  "status": "string",
  "tahun_ajaran": "string",
  "updated_at": "string"
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**409 — Conflict**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 39. Daftar Jadwal Mengajar Pendidik

`GET` **`/api/v1/schools/me/educators/{id}/schedules`**

**Authentication:** Bearer token required
Admin Sekolah melihat daftar jadwal mengajar tenaga pendidik.
**Role:** `admin_sekolah`

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | Ya | Pendidik ID |
| `semester` | query | string | Tidak disebutkan | Filter semester |

##### Example Request

```python
import requests

response = requests.get(
    "http://localhost:8080/api/v1/schools/me/educators/{id}/schedules",
    headers={
        "Authorization": "Bearer <access_token>",
    },
)
print(response.json())
```

##### Responses

**200 — OK**
PendidikJadwal[]

```json
[
  {
    "created_at": "string",
    "hari": "string",
    "id": "string",
    "jam_mulai": "string",
    "jam_selesai": "string",
    "kelas_id": "string",
    "mapel_id": "string",
    "pendidik_id": "string",
    "sekolah_id": "string",
    "semester": "string",
    "status": "string",
    "tahun_ajaran": "string",
    "updated_at": "string"
  }
]
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 40. Perbarui Jadwal Mengajar

`PUT` **`/api/v1/schools/me/educators/{id}/schedules/{schedule_id}`**

**Authentication:** Bearer token required
Admin Sekolah memperbarui jadwal mengajar tenaga pendidik.
**Role:** `admin_sekolah`

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | Ya | Pendidik ID |
| `schedule_id` | path | string | Ya | Schedule ID |

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `hari` | string | Ya | One of seninselasarabukamisjumatsabtuminggu |
| `jam_mulai` | string | Ya | — |
| `jam_selesai` | string | Ya | — |
| `kelas_id` | string | Ya | — |
| `mapel_id` | string | Ya | — |
| `semester` | string | Ya | max 20 |
| `tahun_ajaran` | string | Ya | max 20 |

```json
{
  "hari": "senin",
  "jam_mulai": "string",
  "jam_selesai": "string",
  "kelas_id": "string",
  "mapel_id": "string",
  "semester": "string",
  "tahun_ajaran": "string"
}
```

##### Example Request

```python
import requests

response = requests.put(
    "http://localhost:8080/api/v1/schools/me/educators/{id}/schedules/{schedule_id}",
    headers={
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
    },
    json={
        "hari": "senin",
        "jam_mulai": "string",
        "jam_selesai": "string",
        "kelas_id": "string",
        "mapel_id": "string",
        "semester": "string",
        "tahun_ajaran": "string",
    },
)
print(response.json())
```

##### Responses

**200 — OK**
PendidikJadwal

```json
{
  "created_at": "string",
  "hari": "string",
  "id": "string",
  "jam_mulai": "string",
  "jam_selesai": "string",
  "kelas_id": "string",
  "mapel_id": "string",
  "pendidik_id": "string",
  "sekolah_id": "string",
  "semester": "string",
  "status": "string",
  "tahun_ajaran": "string",
  "updated_at": "string"
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**409 — Conflict**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 41. Hapus Jadwal Mengajar

`DELETE` **`/api/v1/schools/me/educators/{id}/schedules/{schedule_id}`**

**Authentication:** Bearer token required
Admin Sekolah menghapus jadwal mengajar tenaga pendidik.
**Role:** `admin_sekolah`

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | Ya | Pendidik ID |
| `schedule_id` | path | string | Ya | Schedule ID |

##### Example Request

```python
import requests

response = requests.delete(
    "http://localhost:8080/api/v1/schools/me/educators/{id}/schedules/{schedule_id}",
    headers={
        "Authorization": "Bearer <access_token>",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

```json
{}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 42. Lihat Profil Tenaga Pendidik yang Login

`GET` **`/api/v1/educators/me`**

**Authentication:** Bearer token required
Tenaga Pendidik melihat profilnya sendiri.
**Role:** `tenaga_pendidik`

##### Example Request

```python
import requests

response = requests.get(
    "http://localhost:8080/api/v1/educators/me",
    headers={
        "Authorization": "Bearer <access_token>",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

*Response model: `Pendidik`*

```json
{
  "agama": "string",
  "alamat": "string",
  "created_at": "string",
  "email": "user@example.com",
  "foto_url": "string",
  "id": "string",
  "is_wali_kelas": true,
  "jabatan": "string",
  "jenis_kelamin": "string",
  "kelas_yang_diampu": "string",
  "kewarganegaraan": "string",
  "mata_pelajaran": "string",
  "nama_lengkap": "string",
  "nip": "string",
  "no_telepon": "string",
  "nuptk": "string",
  "sekolah_id": "string",
  "status": "string",
  "status_kepegawaian": "string",
  "tanggal_lahir": "string",
  "tempat_lahir": "string",
  "updated_at": "string",
  "user_id": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 43. Perbarui Profil Tenaga Pendidik

`PUT` **`/api/v1/educators/me`**

**Authentication:** Bearer token required
Tenaga Pendidik memperbarui profilnya sendiri.
**Role:** `tenaga_pendidik`

##### Request Body (`application/json`)

| Field | Type | Required | Description / Constraints |
|---|---|---|---|
| `agama` | string | Ya | max 20 |
| `alamat` | string | Ya | max 1000 |
| `foto_url` | string | Ya | — |
| `is_wali_kelas` | boolean | Ya | — |
| `jabatan` | string | Ya | One of: guru_mata_pelajaran | wali_kelas | kepala_sekolah | staff_tu |
| `jenis_kelamin` | string | Ya | One of: laki_laki | perempuan |
| `kelas_yang_diampu` | string | Ya | max 100 |
| `kewarganegaraan` | string | Ya | One of: WNI | WNA |
| `mata_pelajaran` | string | Ya | max 100 |
| `nama_lengkap` | string | Ya | — |
| `no_telepon` | string | Ya | max 20 |
| `status_kepegawaian` | string | Ya | One of: pns | ptt | honorer |
| `tanggal_lahir` | string | Ya | — |
| `tempat_lahir` | string | Ya | max 100 semua field wajib |

```json
{
  "nama_lengkap": "Guru Update",
  "is_wali_kelas": false,
  "jenis_kelamin": "perempuan",
  "tempat_lahir": "Bandung",
  "tanggal_lahir": "1985-01-15",
  "agama": "islam",
  "alamat": "Jl. Pendidikan No. 1",
  "no_telepon": "081234567890",
  "kewarganegaraan": "WNI",
  "status_kepegawaian": "pns",
  "jabatan": "guru_mata_pelajaran",
  "mata_pelajaran": "Matematika",
  "kelas_yang_diampu": "Kelas 5A, 5B",
  "foto_url": "https://cdn.simas.id/foto.jpg"
}
```

##### Example Request

```python
import requests

response = requests.put(
    "http://localhost:8080/api/v1/educators/me",
    headers={
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
    },
    json={
        "nama_lengkap": "Guru Update",
        "is_wali_kelas": False,
        "jenis_kelamin": "perempuan",
        "tempat_lahir": "Bandung",
        "tanggal_lahir": "1985-01-15",
        "agama": "islam",
        "alamat": "Jl. Pendidikan No. 1",
        "no_telepon": "081234567890",
        "kewarganegaraan": "WNI",
        "status_kepegawaian": "pns",
        "jabatan": "guru_mata_pelajaran",
        "mata_pelajaran": "Matematika",
        "kelas_yang_diampu": "Kelas 5A, 5B",
        "foto_url": "https://cdn.simas.id/foto.jpg",
    },
)
print(response.json())
```

##### Responses

**200 — OK**

*Response model: `Pendidik`*

```json
{
  "agama": "string",
  "alamat": "string",
  "created_at": "string",
  "email": "user@example.com",
  "foto_url": "string",
  "id": "string",
  "is_wali_kelas": true,
  "jabatan": "string",
  "jenis_kelamin": "string",
  "kelas_yang_diampu": "string",
  "kewarganegaraan": "string",
  "mata_pelajaran": "string",
  "nama_lengkap": "string",
  "nip": "string",
  "no_telepon": "string",
  "nuptk": "string",
  "sekolah_id": "string",
  "status": "string",
  "status_kepegawaian": "string",
  "tanggal_lahir": "string",
  "tempat_lahir": "string",
  "updated_at": "string",
  "user_id": "string"
}
```

**400 — Bad Request**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 44. Jadwal Mengajar Harian

`GET` **`/api/v1/educators/me/schedules`**

**Authentication:** Bearer token required
Tenaga Pendidik melihat jadwal mengajar harian. Tanggal opsional (DD-MM-YYYY), default hari ini.
**Role:** `tenaga_pendidik`
Query tanggal opsional, format DD-MM-YYYY.

##### Parameters

| Field | In | Type | Required | Description |
|---|---|---|---|---|
| `tanggal` | query | string | Tidak disebutkan | Tanggal (DD-MM-YYYY) |

##### Example Request

```python
import requests

response = requests.get(
    "http://localhost:8080/api/v1/educators/me/schedules",
    headers={
        "Authorization": "Bearer <access_token>",
    },
)
print(response.json())
```

##### Responses

**200 — OK**
PendidikJadwal[]

```json
[
  {
    "created_at": "string",
    "hari": "string",
    "id": "string",
    "jam_mulai": "string",
    "jam_selesai": "string",
    "kelas_id": "string",
    "mapel_id": "string",
    "pendidik_id": "string",
    "sekolah_id": "string",
    "semester": "string",
    "status": "string",
    "tahun_ajaran": "string",
    "updated_at": "string"
  }
]
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

#### 45. Jadwal Mengajar Minggu Ini

`GET` **`/api/v1/educators/me/schedules/this-week`**

**Authentication:** Bearer token required
Tenaga Pendidik melihat seluruh jadwal mengajar minggu ini.
**Role:** `tenaga_pendidik`

##### Example Request

```python
import requests

response = requests.get(
    "http://localhost:8080/api/v1/educators/me/schedules/this-week",
    headers={
        "Authorization": "Bearer <access_token>",
    },
)
print(response.json())
```

##### Responses

**200 — OK**
PendidikJadwal[]

```json
[
  {
    "created_at": "string",
    "hari": "string",
    "id": "string",
    "jam_mulai": "string",
    "jam_selesai": "string",
    "kelas_id": "string",
    "mapel_id": "string",
    "pendidik_id": "string",
    "sekolah_id": "string",
    "semester": "string",
    "status": "string",
    "tahun_ajaran": "string",
    "updated_at": "string"
  }
]
```

**401 — Unauthorized**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

**403 — Forbidden**

*Response model: `ErrorResponse`*

```json
{
  "code": "string",
  "message": "string"
}
```

---

## 4. Alur Integrasi yang Tercantum dalam Sumber

### 4.1 Login Pusat

1. Frontend mengirim email dan password ke `POST /auth/central/login`.
2. Kontrak sebelumnya menyebut `200 OK` dengan `SessionResponse`.
3. **Catatan:** endpoint ini tidak muncul dalam enam file BE terbaru; konfirmasi ulang sebelum integrasi.

### 4.2 Login Pengguna Internal dengan Pembaruan Password

1. Frontend mengirim `identifier` dan `password` ke `POST /auth/internal/login`.
2. `200 OK` berarti login normal dan mengembalikan `SessionResponse`.
3. `202 Accepted` berarti pengguna wajib mengganti password dan response menggunakan `ForceUpdateResponse`.
4. Endpoint `PUT /auth/internal/update-password` secara eksplisit meminta `Authorization: Bearer <temp_token>`.
5. Setelah pembaruan berhasil, endpoint mengembalikan `SessionResponse`.

### 4.3 Registrasi Admin Sekolah melalui Invitation

1. Super Admin membuat undangan melalui `POST /api/v1/admin/schools/invitation`.
2. Backend mengembalikan `link` dan `expired_in_days` (7 hari); deskripsi menyatakan email berisi link yang sama dikirim ke penerima.
3. Penerima memvalidasi token melalui `GET /api/v1/schools/invitation/validate`.
4. Penerima mengirim data registrasi melalui `POST /api/v1/schools/invitation/register`.
5. Backend mengirim OTP 6 karakter ke email dan menyimpan data registrasi sementara; akun belum dibuat pada tahap ini.
6. `POST /api/v1/schools/invitation/verify-otp` memverifikasi OTP dan membuat akun `admin_sekolah` setelah OTP valid.
7. `POST /api/v1/schools/invitation/resend-otp` digunakan untuk mengirim ulang OTP selama pendaftaran pending tersedia.

### 4.4 Submit Data Sekolah dan Penggunaan Master Wilayah

1. Ambil data jenjang dari `GET /api/v1/schools/levels`.
2. Ambil provinsi melalui `GET /api/v1/regions/provinces`.
3. Ambil kabupaten/kota berdasarkan `parent_id` provinsi melalui `/api/v1/regions/regencies`.
4. Ambil kecamatan berdasarkan `parent_id` kabupaten/kota melalui `/api/v1/regions/districts`.
5. Ambil desa/kelurahan berdasarkan `parent_id` kecamatan melalui `/api/v1/regions/villages`.
6. Submit data sekolah dan file melalui `POST /api/v1/schools/me/data` dengan `multipart/form-data`.

### 4.5 Verifikasi Sekolah dan Verifikasi KYC

- **Verifikasi sekolah:** menggunakan `GET /api/v1/schools`, `GET /api/v1/schools/{id}`, `GET /api/v1/schools/{id}/legal-documents`, dan `PUT /api/v1/schools/{id}/verify`.
- **Verifikasi KYC Wali Murid:** menggunakan endpoint `/api/v1/admin/onboarding`, `/api/v1/admin/kyc`, dan `/api/v1/admin/students` yang dijelaskan terpisah dalam dokumentasi BE.
- Jangan menganggap endpoint onboarding/KYC sebagai endpoint verifikasi sekolah.

## 5. Konvensi dan Catatan Integrasi Frontend

### 5.1 Base URL dan Path

Gunakan base URL berupa host saja:

```env
NUXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

Path harus digunakan persis seperti di indeks. Endpoint autentikasi menggunakan `/auth/...`, sedangkan endpoint aplikasi menggunakan `/api/v1/...`. Jangan menambahkan prefix `/api/v1` secara global.

### 5.2 Authentication

| Keterangan pada sumber | Perlakuan |
|---|---|
| `No authentication` / public | Tidak memerlukan access token |
| `Bearer token required` | Kirim `Authorization: Bearer <access_token>` |
| Temporary token pada update password | Kirim `Authorization: Bearer <temp_token>` sesuai instruksi header endpoint |

### 5.3 Content Type

- Gunakan `application/json` untuk request JSON.
- Gunakan `multipart/form-data` untuk `POST /api/v1/schools/me/data`.
- Saat menggunakan `FormData` di browser, biarkan browser/fetch menetapkan multipart boundary; jangan memaksakan boundary manual.

### 5.4 Error Response

Bentuk error yang dicontohkan pada sumber:

```json
{
  "code": "string",
  "message": "string"
}
```

Tidak semua endpoint menampilkan schema error lengkap. Ikuti response yang benar-benar dikembalikan backend.

## 6. Catatan Rekonsiliasi dan Hal yang Perlu Dikonfirmasi ke BE

1. **Dua endpoint dari kontrak sebelumnya:** `POST /auth/central/login` dan `GET /api/v1/schools/me/progress` tidak tercantum dalam enam file BE terbaru. Keduanya tetap dimasukkan sebagai referensi historis dan perlu dikonfirmasi ulang.
2. **Verifikasi sekolah vs. onboarding Wali Murid:** endpoint `/api/v1/admin/onboarding`, `/api/v1/admin/kyc/{id}/verify`, dan `/api/v1/admin/students/{id}/verify` menjelaskan KYC Wali Murid/data anak. Verifikasi sekolah menggunakan `/api/v1/schools/{id}/verify`.
3. **Role `POST /api/v1/admin/register-educator`:** deskripsi menyebut dapat diakses `admin_sekolah` atau `super_admin`, tetapi field `Role:` secara eksplisit menuliskan `super_admin`. Perlu kepastian BE.
4. **Role `GET /api/v1/admin/onboarding`:** endpoint mensyaratkan Bearer token, tetapi field role eksplisit tidak dicantumkan pada bagian endpoint. Deskripsi menyebut daftar pengajuan untuk review Super Admin.
5. **Nama field dokumen SK Pendirian:** bagian Form Fields menuliskan `sk_pendirian` sebagai teks dan juga file, sedangkan parameter rinci serta contoh request menggunakan `sk_pendirian_file` untuk file PDF. Konfirmasi nama field multipart yang benar.
6. **Invitation response:** response pembuatan invitation memuat `link` dan `expired_in_days`, bukan field token dan expiry timestamp terpisah. Deskripsi menyebut email dikirim dengan link yang sama. Frontend sebaiknya tidak mengasumsikan adanya `invitation_token` atau `expires_at` tanpa konfirmasi.
7. **Response schema tidak lengkap:** beberapa endpoint menampilkan `{}`, `{ ... }`, `map`, atau hanya nama schema. Field yang tidak dicantumkan tidak boleh dianggap tersedia sampai dikonfirmasi.
8. **Temporary token:** label autentikasi update password tertulis `No authentication`, tetapi catatan header meminta Bearer temporary token. Ikuti instruksi header sambil minta konfirmasi perilaku middleware.
9. **Perbedaan jumlah endpoint:** dokumen ini merangkum 45 endpoint unik dari dua lapisan sumber: 43 endpoint pada enam file BE terbaru dan 2 endpoint yang hanya tercantum dalam kontrak sebelumnya. Angka 45 bukan klaim bahwa seluruh endpoint sudah aktif pada server.

## 7. Sumber Dokumen

### 7.1 Enam file BE terbaru

- `Register new super admin#.txt`
- `Admin - Verification.txt`
- `Sekolah Invitation.txt`
- `Wilayah.txt`
- `Sekolah.txt`
- `Tenaga Pendidik.txt`

### 7.2 Kontrak sebelumnya

- `SIMAS_API_Contract_Organized_v2.md` — digunakan hanya untuk mempertahankan detail `POST /auth/central/login` dan `GET /api/v1/schools/me/progress` yang tidak muncul dalam enam file terbaru.

> Dokumen ini merupakan konsolidasi dokumentasi tertulis, bukan hasil verifikasi langsung terhadap server BE. Perubahan implementasi atau ketidaksesuaian kontrak perlu dikonfirmasi kepada tim Backend.
