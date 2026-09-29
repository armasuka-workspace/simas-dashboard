# **Dokumentasi Lengkap SIMAS API — Seluruh Endpoint** 

Dokumen ini menjelaskan seluruh endpoint API SIMAS (Sistem Informasi Manajemen Sekolah), mencakup autentikasi internal, autentikasi mobile (Wali Murid), registrasi sekolah, verifikasi, onboarding (KYC & Siswa Data), manajemen tenaga pendidik, dan jadwal. 

## **Daftar Isi** 

1. Ringkasan Sistem 

   - 1.1. Daftar Endpoint 

2. Autentikasi & Otorisasi 

3. Legacy Auth 

4. Autentikasi Mobile (Wali Murid) 

5. Autentikasi Internal 

6. Registrasi & Verifikasi Sekolah 

7. Onboarding Wali Murid 

8. Manajemen Tenaga Pendidik 

9. Admin Verifikasi 

10. Health Check 

11. Collection & Environment Postman 

12. Kode Error & Handling 

13. Catatan Teknis 

## **1. Ringkasan Sistem** 

SIMAS menyediakan beberapa alur utama: 

|**Alur**|**Deskripsi**|**Role**|
|---|---|---|
|**Tanpa**|Registrasi sekolah, tracking progress, master|—|
|**Autentikasi**|data jenjang, invitation||
|**Super Admin**|Verifikasi sekolah, verifikasi KYC/SiswaData,<br>registrasi admin_sekolah & tenaga_pendidik|`super_admin`|
|**Admin**<br>**Sekolah**|Kelola data sekolah, manajemen tenaga<br>pendidik & jadwal|`admin_sekolah`|



|**Alur**|**Deskripsi**|**Role**|
|---|---|---|
|**Tenaga**<br>**Pendidik**|Lihat profil & jadwal mengajar|`tenaga_pendidik`|
|**Wali Murid**<br>**(Mobile)**|Registrasi manual/OAuth, OTP verifikasi, KYC,<br>submit data siswa|`wali_murid`|



### **Base URL** 

```
Development: http://localhost:8080
```

### **Swagger UI** 

```
http://localhost:8080/swagger/index.html
```

### **Build docs** 

```
swag init -g cmd/api/main.go
```

## **1.1 Daftar Endpoint** 

Tabel berikut merangkum seluruh endpoint API SIMAS beserta kebutuhan autentikasi dan role. 

|**Method**|**Path**|**Auth**|**Ro**|
|---|---|---|---|
|**Legacy**||||
|**Auth**||||
|GET|`/auth/config`|Tidak|—|
|POST|`/auth/google`|Tidak|—|
|POST|`/auth/oauth/complete`|Tidak|—|
|POST|`/auth/refresh`|Tidak|—|
|POST|`/auth/logout`|Ya|Se|
|GET|`/auth/me`|Ya|Se|
|POST|`/auth/pusat/login`|Tidak|—|



|**Method**<br>POST|**Path**<br>`/auth/pusat/register`|**Auth**<br>Ya|**Ro**<br>`su`|
|---|---|---|---|
|POST|`/auth/internal/login`|Tidak|—|
|PUT|`/auth/internal/update-password`|Ya*|—|
|**Mobile**<br>**Auth**||||
|POST|`/api/v1/auth/mobile/register`|Tidak|—|
|POST|`/api/v1/auth/mobile/verify-otp`|Tidak|—|
|POST|`/api/v1/auth/mobile/resend-otp`|Tidak|—|
|POST|`/api/v1/auth/mobile/login`|Tidak|—|
|POST|`/api/v1/auth/mobile/oauth`|Tidak|—|
|POST|`/api/v1/auth/mobile/oauth/complete`|Tidak|—|
|POST|`/api/v1/auth/refresh`|Tidak|—|
|POST|`/api/v1/auth/logout`|Ya|Se|
|**Sekolah —**<br>**Publik**||||
|GET|`/api/v1/sekolah/invitation/validate`|Tidak|—|
|POST|`/api/v1/sekolah/invitation/register`|Tidak|—|
|GET<br>**Sekolah —**<br>**Super**<br>**Admin**|`/api/v1/sekolah/jenjang`|Tidak|—|
|GET|`/api/v1/sekolah`|Ya|`su`|
|GET|`/api/v1/sekolah/{id}`|Ya|`su`|
|GET|`/api/v1/sekolah/{id}/dokumen-legalitas`|Ya|`su`|
|PUT|`/api/v1/sekolah/{id}`|Ya|`su`|
|PUT|`/api/v1/sekolah/{id}/verifikasi`|Ya|`su`|
|POST<br>**Sekolah —**<br>**Admin**|`/api/v1/admin/sekolah/invitation`|Ya|`su`|



|**Method**<br>**Sekolah**|**Path**|**Auth**|**Ro**|
|---|---|---|---|
|GET|`/api/v1/sekolah/saya`|Ya|`ad`|
|PUT|`/api/v1/sekolah/saya`|Ya|`ad`|
|POST|`/api/v1/sekolah/saya/data`|Ya|`ad`|
|GET|`/api/v1/sekolah/saya/progress`|Ya|`ad`|
|POST|`/api/v1/sekolah/saya/pengajuan-ulang`|Ya|`ad`|
|POST|`/api/v1/sekolah/saya/register-tenaga-pendidik`|Ya|`ad`|
|**Tenaga**<br>**Pendidik —**<br>**Admin**<br>**Sekolah**||||
|POST|`/api/v1/sekolah/saya/pendidik`|Ya|`ad`|
|GET|`/api/v1/sekolah/saya/pendidik`|Ya|`ad`|
|GET|`/api/v1/sekolah/saya/pendidik/{id}`|Ya|`ad`|
|PUT|`/api/v1/sekolah/saya/pendidik/{id}`|Ya|`ad`|
|PUT|`/api/v1/sekolah/saya/pendidik/{id}/status`|Ya|`ad`|
|POST|`/api/v1/sekolah/saya/pendidik/{id}/jadwal`|Ya|`ad`|
|GET|`/api/v1/sekolah/saya/pendidik/{id}/jadwal`|Ya|`ad`|
|PUT|`/api/v1/sekolah/saya/pendidik/{id}/jadwal/{jadwal_id}`|Ya|`ad`|
|DELETE<br>**Tenaga**<br>**Pendidik —**<br>**Profil &**<br>**Jadwal**|`/api/v1/sekolah/saya/pendidik/{id}/jadwal/{jadwal_id}`|Ya|`ad`|
|GET|`/api/v1/pendidik/saya`|Ya|`te`|
|PUT|`/api/v1/pendidik/saya`|Ya|`te`|
|GET|`/api/v1/pendidik/saya/jadwal`|Ya|`te`|
|GET<br>**Onboarding**<br>**Wali Murid**<br>GET|`/api/v1/pendidik/saya/jadwal/minggu-ini`<br>`/api/v1/mobile/status-verifikasi`|Ya<br>Ya|`te`<br>`wa`|



|**Method**|**Path**|**Auth**|**Ro**|
|---|---|---|---|
|POST|`/api/v1/mobile/kyc`|Ya|`wa`|
|POST|`/api/v1/mobile/kyc/lengkap`|Ya|`wa`|
|POST|`/api/v1/mobile/kyc-children`|Ya|`wa`|
|GET|`/api/v1/mobile/kyc`|Ya|`wa`|
|POST|`/api/v1/mobile/siswa`|Ya|`wa`|
|GET|`/api/v1/mobile/siswa`|Ya|`wa`|
|**Admin**||||
|**Verifikasi**<br>**(Super**<br>**Admin)**||||
|GET|`/api/v1/admin/onboarding`|Ya|`su`|
|GET|`/api/v1/admin/onboarding/{user_id}`|Ya|`su`|
|PUT|`/api/v1/admin/onboarding/{user_id}/verifikasi`|Ya|`su`|
|PUT|`/api/v1/admin/kyc/{id}/verifikasi`|Ya|`su`|
|PUT|`/api/v1/admin/siswa/{id}/verifikasi`|Ya|`su`|
|POST|`/api/v1/admin/register-admin-sekolah`|Ya|`su`|
|POST|`/api/v1/admin/register-tenaga-pendidik`|Ya|`su`|
|**Monitoring**<br>GET|`/health`|Tidak|—|



* `PUT /auth/internal/update-password` menerima **temp token** di header `Authorization` , bukan access token reguler. 

## **2. Autentikasi & Otorisasi** 

Semua endpoint terproteksi menggunakan **Bearer Token** (JWT), kecuali endpoint login, register, OTP, OAuth, invitation, health, dan master data. 

**Header** 

```
Authorization: Bearer <access_token>
Content-Type: application/json
```

### **Role yang Tersedia** 

- `super_admin` — Full access 

- `admin_sekolah` — Manage own school & teachers 

- `tenaga_pendidik` — View own profile & schedule 

- `wali_murid` — Mobile app user 

### **Endpoint Routing Notes** 

- **Legacy Routes** ( `/auth/*` , `/auth/internal/*` ): endpoint login, refresh, logout, config, me, Google OAuth, super-admin login, dan internal login/update-password. Tidak didahului `/api/v1` . 

- **API v1 Routes** ( `/api/v1/*` ): semua mobile auth, sekolah, pendidik, admin KYC/verifikasi, onboarding. 

## **3. Legacy Auth** 

Endpoint lama untuk web / kompatibilitas. Mobile app lebih dianjurkan menggunakan API v1. 

### **3.1 Google OAuth Login** 

**POST** `/auth/google` 

**Tanpa autentikasi** , rate limit: `oauth` . 

#### **Request Body** 

- `{` <mark>`"id_token": "<google_id_token>"`</mark> 

- `}` 

#### **Response** 

- **200** — `SessionResponse` 

**202** — `OAuthPendingResponse` (user baru, lanjutkan ke `/auth/oauth/complete` ) 

### **3.2 Complete OAuth Registration** 

**POST** `/auth/oauth/complete` 

**Tanpa autentikasi** , rate limit: `oauth` . 

#### **Request Body** 

```
{
"temp_user_id": "uuid-temp-user",
"no_whatsapp": "081234567890",
"nama_lengkap": "Budi Santoso"
}
```

#### **Response 200** 

```
SessionResponse
```

### **3.3 Refresh Token** 

**POST** `/auth/refresh` 

**Tanpa autentikasi** , rate limit: `refresh` . 

#### **Request Body** 

```
{
"refresh_token": "<refresh_token>"
}
```

#### **Response 200** 

```
SessionResponse
```

### **3.4 Logout** 

**POST** `/auth/logout` 

**Bearer auth** . Revoke access token & refresh token. 

#### **Request Body (opsional)** 

```
{
"refresh_token": "<refresh_token>"
}
```

### **3.5 Get Current User** 

**GET** `/auth/me` 

**Bearer auth** . 

#### **Response 200** 

```
{
"user": { ... }
}
```

### **3.6 Konfigurasi Autentikasi (Tanpa Autentikasi)** 

**GET** `/auth/config` 

**Tanpa autentikasi** . Mengembalikan Google Client ID. 

#### **Response 200** 

```
{
}
```

```
"google_client_id": "...apps.googleusercontent.com"
```

## **4. Autentikasi Mobile (Wali Murid)** 

Semua endpoint berada di bawah `/api/v1/auth/mobile` kecuali refresh/logout. 

### **4.1 Registrasi Manual dengan OTP** 

**POST** `/api/v1/auth/mobile/register` 

**Tanpa autentikasi** , rate limit: `register` . 

Registrasi akun baru. OTP alfanumerik (6 karakter campuran huruf & angka) dikirim ke email. 

#### **Request Body** 

```
{
```

```
"nama_lengkap": "Budi Santoso",
```

```
"email": "budi@email.com",
```

- <mark>`"no_whatsapp": "081234567890",`</mark> 

- <mark>`"password": "Password123!",`</mark> 

- <mark>`"confirm_password": "Password123!",`</mark> 

- <mark>`"setuju_kebijakan": true`</mark> 

- `}` 

**Validasi** 

`password` == `confirm_password setuju_kebijakan` harus `true` 

Password minimal 8 karakter, uppercase + lowercase + angka + simbol 

#### **Response 201** 

```
{
"message": "verification_code_sent",
"email": "budi@email.com",
"expires_in": 180
}
```

### **4.2 Verifikasi OTP** 

**POST** `/api/v1/auth/mobile/verify-otp` 

**Tanpa autentikasi** , rate limit: `verify_otp` . 

#### **Request Body** 

```
{
"email": "budi@email.com",
"otp_code": "A3B9C1"
}
```

#### **Response 200** 

```
{
"message": "Email berhasil diverifikasi. Silakan login.",
"email": "budi@email.com"
}
```

### **4.3 Resend OTP** 

**POST** `/api/v1/auth/mobile/resend-otp` 

**Tanpa autentikasi** , rate limit: `resend_otp` . 

#### **Request Body** 

```
{
"email": "budi@email.com"
}
```

### **4.4 Login Mobile** 

**POST** `/api/v1/auth/mobile/login` 

**Tanpa autentikasi** , rate limit: `login` . 

Login menggunakan email + password. 

#### **Request Body** 

```
{
"identifier": "budi@email.com",
"password": "Password123!"
}
```

#### **Response 200** 

`SessionResponse` dengan `redirect_to: "/mobile/kyc"` jika KYC belum lengkap. 

### **4.5 Mobile Google OAuth** 

**POST** `/api/v1/auth/mobile/oauth` 

**Tanpa autentikasi** , rate limit: `oauth` . 

#### **Request Body** 

```
{
"google_token": "<google_id_token>"
}
```

#### **Response** 

**200** — `SessionResponse` 

**202** — `OAuthPendingResponse` (lanjutkan ke `/api/v1/auth/mobile/oauth/complete` ) 

### **4.6 Complete Mobile OAuth** 

**POST** `/api/v1/auth/mobile/oauth/complete` 

**Tanpa autentikasi** , rate limit: `oauth` . 

#### **Request Body** 

```
{
"temp_user_id": "uuid-temp-user",
"no_whatsapp": "081234567890",
```

```
"nama_lengkap": "Budi Santoso"
}
```

#### **Response 200** 

```
SessionResponse
```

### **4.7 Refresh Token (v1)** 

**POST** `/api/v1/auth/refresh` 

**Tanpa autentikasi** , rate limit: `refresh` . 

#### **Request Body** 

```
{
"refresh_token": "<refresh_token>"
}
```

#### **Response 200** 

```
SessionResponse
```

### **4.8 Logout (v1)** 

**POST** `/api/v1/auth/logout` 

**Bearer auth** . 

## **5. Autentikasi Internal** 

Endpoint untuk super admin, admin sekolah, dan tenaga pendidik. 

### **5.1 Login Super Admin** 

**POST** `/auth/pusat/login` 

**Tanpa autentikasi** , rate limit: `login` . 

#### **Request Body** 

```
{
"email": "superadmin@simas.id",
"password": "Password123!"
}
```

### **5.2 Registrasi Super Admin** 

**POST** `/auth/pusat/register` 

**Role:** `super_admin` 

Hanya super admin yang dapat mendaftarkan super admin lain. 

#### **Request Body** 

```
{
"email": "newadmin@simas.id",
"name": "Admin Baru",
"password": "Password123!"
}
```

### **5.3 Login Internal (Admin Sekolah / Tenaga Pendidik)** 

**POST** `/auth/internal/login` 

**Tanpa autentikasi** , rate limit: `login` . 

**Admin Sekolah** : gunakan `email` 

**Tenaga Pendidik** : gunakan `NIP` atau `NUPTK` (hanya angka) 

#### **Request Body** 

```
{
"identifier": "admin@sekolah.id",
"password": "TempPass123!"
}
```

#### **Response** 

**200** — `SessionResponse` normal 

- **202** — `ForceUpdateResponse` — password pertama kali atau reset, wajib ganti via `/auth/internal/update-password` 

### **5.4 Force Update Password** 

**PUT** `/auth/internal/update-password` 

**Headers:** `Authorization: Bearer <temp_token>` 

**Request Body** 

```
{
"old_password": "TempPass123!",
"new_password": "NewSecure123!",
"confirm_password": "NewSecure123!"
}
```

#### **Response 200** 

```
SessionResponse
```

### **5.5 Registrasi Admin Sekolah (oleh Super Admin)** 

**POST** `/api/v1/admin/register-admin-sekolah` 

**Role:** `super_admin` 

#### **Request Body** 

```
{
"email": "admin@sekolah.id",
"name": "Kepala Sekolah"
}
```

#### **Response 201** 

```
{
"message": "Akun admin_sekolah berhasil dibuat",
"user": { ... },
"temp_password": "XyZ9#abcD"
}
```

### **5.6 Registrasi Tenaga Pendidik oleh Super Admin** 

**POST** `/api/v1/admin/register-tenaga-pendidik` 

**Role:** `super_admin` 

Mendaftarkan akun tenaga_pendidik secara langsung oleh super admin. 

#### **Request Body** 

```
{
"email": "guru@sekolah.id",
"name": "Guru Matematika"
}
```

**Response 201** 

```
{
"message": "Akun tenaga_pendidik berhasil dibuat",
"user": { ... },
"temp_password": "AbC123!xYz"
}
```

## **6. Registrasi & Verifikasi Sekolah** 

### **6.1 Generate Invitation Sekolah** 

**POST** `/api/v1/admin/sekolah/invitation` 

**Role:** `super_admin` 

Membuat invitation token untuk registrasi admin sekolah. 

#### **Request Body** 

```
{
"email": "sekolah.baru@simas.id",
"name": "Admin Sekolah Baru"
}
```

#### **Response 201** 

```
{
"message": "Invitation berhasil dibuat",
"invitation_token": "inv-uuid",
"email": "sekolah.baru@simas.id",
"expires_at": "2026-09-18T00:00:00Z"
}
```

### **6.2 Validate Invitation** 

**GET** `/api/v1/sekolah/invitation/validate?token=<invitation_token>` 

**Tanpa autentikasi** . 

#### **Response 200** 

```
{
"valid": true,
"email": "sekolah.baru@simas.id",
```

```
"name": "Admin Sekolah Baru"
}
```

### **6.3 Register dari Invitation** 

**POST** `/api/v1/sekolah/invitation/register` 

**Tanpa autentikasi** . 

#### **Request Body** 

```
{
"token": "<invitation_token>",
"email": "sekolah.baru@simas.id",
"password": "PasswordBaru123!",
"name": "Admin Sekolah Baru"
}
```

### **6.4 Submit Data Sekolah (Admin Sekolah dari Invitation)** 

**POST** `/api/v1/sekolah/saya/data` 

**Role:** `admin_sekolah` 

Mengisi data sekolah setelah registrasi dari invitation. Endpoint menerima `multipart/formdata` . 

#### **Form Fields** 

|**Field**|**Tipe**|**Keterangan**||
|---|---|---|---|
|`nama`|text|Wajib||
|`jenjang`|text|Wajib, enum:<br>`sd_mi` ,|<br>`smp_mts` ,<br>`sma_smk_ma_mak`|
|`email`|text|Wajib||
|`npsn`|text|Opsional||
|`alamat`|text|Opsional||
|`provinsi_id`|text|Opsional||
|`kabupaten_kota_id`|text|Opsional||
|`kecamatan_id`|text|Opsional||
|`desa_id`|text|Opsional||
|`kode_pos`|text|Opsional||



|**Field**|**Tipe**|**Keterangan**|
|---|---|---|
|`latitude`|text|Opsional, float|
|`longitude`|text|Opsional, float|
|`telepon`|text|Opsional|
|`website`|text|Opsional|
|`yayasan`|text|Opsional|
|`kepala_sekolah_nama`|text|Opsional|
|`kepala_sekolah_nip`|text|Opsional|
|`jumlah_siswa`|text|Opsional, integer|
|`jumlah_pendidik`|text|Opsional, integer|
|`tanggal_berdiri`|text|Opsional,<br>`YYYY-MM-DD`|
|`sk_pendirian`|text|Opsional|
|`akta_pendirian`|file|PDF|
|`nib`|file|PDF|
|`sk_pendirian`|file|PDF|
|`siop`|file|PDF|



### **6.5 List Jenjang Pendidikan** 

**GET** `/api/v1/sekolah/jenjang` 

**Tanpa autentikasi** . Master data jenjang. 

#### **Response 200** 

```
[
  { "id": "sd_mi", "nama": "SD / MI" },
  { "id": "smp_mts", "nama": "SMP / MTS" },
  { "id": "sma_smk_ma_mak", "nama": "SMA / SMK / MA / MAK" }
]
```

### **6.6 List Sekolah (Super Admin)** 

**GET** `/api/v1/sekolah?page=1&limit=10&status=&search=` 

**Role:** `super_admin` 

### **6.7 Detail Sekolah (Super Admin)** 

**GET** `/api/v1/sekolah/{id}` 

**Role:** `super_admin` 

### **6.8 Dokumen Legalitas Sekolah (Super Admin)** 

**GET** `/api/v1/sekolah/{id}/dokumen-legalitas` 

**Role:** `super_admin` 

Mengembalikan presigned URL untuk dokumen legalitas. 

### **6.9 Update Sekolah (Super Admin)** 

**PUT** `/api/v1/sekolah/{id}` 

**Role:** `super_admin` 

#### **Request Body (partial)** 

```
{
"nama": "SD Negeri 1 Baru",
"jenjang": "sd_mi",
"status_baru": "aktif"
}
```

### **6.10 Verifikasi Sekolah (Super Admin)** 

**PUT** `/api/v1/sekolah/{id}/verifikasi` 

**Role:** `super_admin` 

#### **Request Body (Setuju)** 

```
{
"status_baru": "aktif",
"catatan": "Data lengkap, diterima"
}
```

#### **Request Body (Tolak)** 

```
{
```

```
"status_baru": "ditolak",
"catatan": "Dokumen NIB tidak valid, mohon upload ulang"
}
```

#### **Efek Verifikasi** 

|**Status Baru**|**Efek**|
|---|---|
|`aktif`|Auto-create akun<br>`admin_sekolah` , kirim email kredensial|
|`ditolak`|Kirim email alasan penolakan ke sekolah|



### **6.11 Get My Sekolah (Admin Sekolah)** 

**GET** `/api/v1/sekolah/saya` 

**Role:** `admin_sekolah` 

### **6.12 Update My Sekolah (Admin Sekolah)** 

**PUT** `/api/v1/sekolah/saya` 

**Role:** `admin_sekolah` 

#### **Request Body (partial)** 

```
{
"nama": "SD Negeri 1 Update",
"telepon": "081234567890"
}
```

### **6.13 Pengajuan Ulang (Admin Sekolah)** 

**POST** `/api/v1/sekolah/saya/pengajuan-ulang` 

**Role:** `admin_sekolah` 

Hanya untuk sekolah dengan status `ditolak` . Status kembali ke `pengajuan` , dokumen harus diupload ulang. 

#### **Response 200** 

```
{
"id": "...",
```

```
"tracking_code": "SKL-20260915-A1B2",
"status": "pengajuan",
"status_label": "Pengajuan Diterima",
```

```
"message": "Pengajuan ulang berhasil. Silakan upload dokumen legalitas di endpoint
}
```

#####  

### **<mark>6.14 Get My Progress (Admin Sekolah)</mark>**  

 

**GET** `/api/v1/sekolah/saya/progress` 

**Role:** `admin_sekolah` 

Mengembalikan data sekolah dan audit state logs. 

## **7. Onboarding Wali Murid** 

Semua endpoint di bawah `/api/v1/mobile` memerlukan role `wali_murid` . 

- **Alur rekomendasi:** Wali murid mengirimkan **KYC lengkap** (foto selfie + foto KTP + data KTP) dan **array data sekolah serta anak** dengan **foto KK** dalam **satu request multipart** ke `POST /api/v1/mobile/kyc-children` . Data KYC dan data anak kemudian diverifikasi bersamaan oleh super admin sebelum akun menjadi aktif. 

### **7.1 Submit KYC Lengkap + Data Anak + KK (multipart)** 

**POST** `/api/v1/mobile/kyc-children` 

**Role:** `wali_murid` 

Endpoint utama onboarding. Menerima `multipart/form-data` dengan: 

- `foto_selfie` — foto wajah wali murid 

- `foto_ktp` — foto KTP wali murid 

- `foto_kk` — foto kartu keluarga 

- field data KYC wali murid 

- `children` — JSON string array data sekolah dan anak 

Tidak bisa submit hanya KYC; data anak ( `children` ) wajib disertakan. 

#### **Form Fields** 

|**Field**|**Tipe**|**Keterangan**|
|---|---|---|
|`foto_selfie`|file (wajib)|Foto wajah (selfie)|
|`foto_ktp`|file (wajib)|Foto KTP|
|`foto_kk`|file (wajib)|Foto kartu keluarga|



|**Field**|**Tipe**|**Keterangan**|
|---|---|---|
|`nik`|text|NIK 16 digit|
|`nama_lengkap`|text (wajib)|Nama lengkap sesuai KTP|
|`tempat_lahir`|text|Tempat lahir|
|`tanggal_lahir`|text (<br>`YYYY-MM-DD` )|Tanggal lahir|
|`jenis_kelamin`|text (<br>`Laki-laki`/<br>`Perempuan` )|Jenis kelamin|
|`agama`|text|Agama|
|`status_perkawinan`|text|Status perkawinan|
|`alamat`|text|Alamat lengkap|
|`alamat_rt`|text|RT|
|`alamat_rw`|text|RW|
|`alamat_provinsi`|text|Provinsi|
|`alamat_kota`|text|Kota/Kabupaten|
|`alamat_kecamatan`|text|Kecamatan|
|`alamat_kelurahan`|text|Kelurahan|
|`alamat_kode_pos`|text|Kode pos|
|`kewarganegaraan`|text (<br>`WNI`/<br>`WNA` , wajib)|Kewarganegaraan|
|`no_whatsapp`|text|Nomor WhatsApp|
|`children`|string JSON (wajib)|Array data sekolah dan anak|



#### **Field** **`children` (JSON string)** 

```
[
  {
"sekolah_id": "...",
"nama_sekolah": "SD Negeri 1",
"nik_anak": "3175012345678902",
"nisn": "1234567890",
"nama_lengkap": "Ani Budiarti",
"tempat_lahir": "Jakarta",
"tanggal_lahir": "2015-06-10",
"jenis_kelamin": "Perempuan",
"kewarganegaraan": "WNI",
"agama": "Islam",
"alamat_lengkap": "Jl. Mawar No. 123"
  }
]
```

**Response 201** 

```
{
"message": "Data KYC dan anak berhasil disubmit",
"kyc": {
"foto_url": "s3://bucket/kyc/{user_id}/foto/{nama}_foto_selfie.jpg",
"foto_ktp_url": "s3://bucket/kyc/{user_id}/ktp/{nama}_foto_ktp.jpg",
    ...
  },
"children": [
    {
"foto_kk_url": "s3://bucket/kyc/{user_id}/kk/{nama}_foto_kk.jpg",
      ...
    }
  ]
}
```

#### **Error Codes** 

`kyc_already_exists` — KYC sudah pernah disubmit. 

- `siswa_data_already_exists` — Salah satu data anak sudah pernah disubmit. `invalid_request` — Format field atau JSON `children` tidak valid. `foto_selfie_required` — Foto selfie wajib diupload. `foto_ktp_required` — Foto KTP wajib diupload. 

- `foto_kk_required` — Foto KK wajib diupload. 

`children_required` — Array data anak/sekolah wajib disertakan. 

### **7.2 Submit KYC Lengkap (Alternatif)** 

**POST** `/api/v1/mobile/kyc/lengkap` 

**Role:** `wali_murid` 

Alternatif jika hanya perlu mengirim KYC lengkap (foto selfie + foto KTP + data KTP) tanpa data anak. Gunakan `multipart/form-data` dengan field `foto_selfie` , `foto_ktp` , dan data KYC. 

Catatan: endpoint ini tidak mengirim data anak. Untuk submit lengkap KYC + anak gunakan `POST /api/v1/mobile/kyc-children` . 

### **7.3 Get KYC** 

**GET** `/api/v1/mobile/kyc` 

**Role:** `wali_murid` 

### **7.4 Get Data Anak** 

**GET** `/api/v1/mobile/siswa` 

**Role:** `wali_murid` 

### **7.5 Status Verifikasi Mobile** 

**GET** `/api/v1/mobile/status-verifikasi` 

**Role:** `wali_murid` 

Mengembalikan status verifikasi akun, KYC, siswa data, dan informasi penghapusan akun. 

**Response 200** 

```
StatusVerifikasiResponse
```

## **8. Manajemen Tenaga Pendidik** 

### **8.1 Tambah Tenaga Pendidik (Admin Sekolah)** 

**POST** `/api/v1/sekolah/saya/pendidik` 

**Role:** `admin_sekolah` 

#### **Request Body** 

```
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

**Enum Validasi** 

`jenis_kelamin` : `laki_laki` , `perempuan` 

`kewarganegaraan` : `WNI` , `WNA` 

`status_kepegawaian` : `pns` , `ptt` , `honorer` 

`jabatan` : `guru_mata_pelajaran` , `wali_kelas` , `kepala_sekolah` , `staff_tu` 

#### **Response 201** 

```
{
```

```
"pendidik": { ... },
```

```
"temp_password": "AbC123!xYz"
}
```

### **8.2 List Tenaga Pendidik (Admin Sekolah)** 

**GET** `/api/v1/sekolah/saya/pendidik?status=&jabatan=&search=&page=1&limit=20` 

**Role:** `admin_sekolah` 

### **8.3 Detail Tenaga Pendidik (Admin Sekolah)** 

**GET** `/api/v1/sekolah/saya/pendidik/{id}` 

**Role:** `admin_sekolah` 

### **8.4 Update Tenaga Pendidik (Admin Sekolah)** 

**PUT** `/api/v1/sekolah/saya/pendidik/{id}` 

**Role:** `admin_sekolah` 

#### **Request Body (partial)** 

```
{
```

```
"nama_lengkap": "Guru Update",
"is_wali_kelas": false,
```

```
"no_telepon": "081234567892"
}
```

### **8.5 Update Status Tenaga Pendidik** 

**PUT** `/api/v1/sekolah/saya/pendidik/{id}/status` 

**Role:** `admin_sekolah` 

**Request Body** 

```
{
"status": "nonaktif",
"alasan": "Mutasi ke sekolah lain"
}
```

#### **Enum Status** 

```
aktif
nonaktif
cuti
```

### **8.6 Tambah Jadwal Mengajar** 

**POST** `/api/v1/sekolah/saya/pendidik/{id}/jadwal` 

**Role:** `admin_sekolah` 

#### **Request Body** 

```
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

#### **Enum Hari** 

`senin` , `selasa` , `rabu` , `kamis` , `jumat` , `sabtu` , `minggu` 

### **8.7 List Jadwal Mengajar** 

**GET** `/api/v1/sekolah/saya/pendidik/{id}/jadwal` 

**Role:** `admin_sekolah` 

### **8.8 Update Jadwal Mengajar** 

**PUT** `/api/v1/sekolah/saya/pendidik/{id}/jadwal/{jadwal_id}` 

**Role:** `admin_sekolah` 

### **8.9 Hapus Jadwal Mengajar** 

**DELETE** `/api/v1/sekolah/saya/pendidik/{id}/jadwal/{jadwal_id}` 

**Role:** `admin_sekolah` 

### **8.10 Registrasi Tenaga Pendidik oleh Admin Sekolah** 

**POST** `/api/v1/sekolah/saya/register-tenaga-pendidik` 

**Role:** `admin_sekolah` 

Mendaftarkan akun tenaga_pendidik untuk sekolah sendiri. 

#### **Request Body** 

```
{
"email": "guru@sekolah.id",
"name": "Guru Matematika"
}
```

#### **Response 201** 

```
{
"message": "Akun tenaga_pendidik berhasil dibuat",
"user": { ... },
"temp_password": "AbC123!xYz"
}
```

### **8.11 My Profile (Tenaga Pendidik)** 

**GET** `/api/v1/pendidik/saya` 

**Role:** `tenaga_pendidik` 

### **8.12 Update My Profile (Tenaga Pendidik)** 

**PUT** `/api/v1/pendidik/saya` 

**Role:** `tenaga_pendidik` 

**Request Body (partial)** 

```
{
"no_telepon": "081234567890"
}
```

### **8.13 My Jadwal Harian** 

**GET** `/api/v1/pendidik/saya/jadwal?tanggal=2026-09-16` 

**Role:** `tenaga_pendidik` 

Query `tanggal` opsional, format `YYYY-MM-DD` . 

### **8.14 My Jadwal Minggu Ini** 

**GET** `/api/v1/pendidik/saya/jadwal/minggu-ini` 

**Role:** `tenaga_pendidik` 

## **9. Admin Verifikasi (Super Admin Pusat)** 

Semua endpoint memerlukan role `super_admin` . 

**Catatan:** Ada 2 jenis verifikasi yang berbeda: 

1. **Verifikasi Pendaftaran Sekolah** — endpoint `/api/v1/sekolah/*` (lihat bagian 6.6 sampai 6.14). Data sekolah dari workflow invitation muncul di sini dengan status `menunggu_verifikasi` . 

2. **Verifikasi Onboarding Wali Murid** — endpoint `/api/v1/admin/onboarding/*` di bawah ini. Hanya untuk data KYC + data anak dari role `wali_murid` . 

### **9.1 List Pengajuan Onboarding Pending** 

**GET** `/api/v1/admin/onboarding` 

Mengembalikan daftar KYC dengan status `pending` yang perlu diverifikasi. 

#### **Response 200** 

```
{
"message": "Daftar pengajuan onboarding pending",
"data": [ { ...KYC... } ]
}
```

### **9.2 Detail Onboarding per Wali Murid** 

**GET** `/api/v1/admin/onboarding/{user_id}` 

Mengembalikan data lengkap: user, KYC, dan semua data anak/sekolah milik wali murid. 

#### **Response 200** 

```
{
"message": "Detail onboarding",
"user": { ... },
"kyc": { ... },
"children": [ { ... } ]
}
```

### **9.3 Verifikasi Onboarding Bersamaan** 

**PUT** `/api/v1/admin/onboarding/{user_id}/verifikasi` 

Approve atau reject KYC dan **seluruh** data anak milik wali murid dalam satu request. Status dan catatan akan diterapkan ke KYC dan semua children. 

#### **Request Body** 

```
{
"status": "approved",
"catatan": "Data lengkap valid"
}
```

#### **Enum Status** 

`approved` , `rejected` , `pending` 

#### **Response 200** 

```
{
"message": "Verifikasi onboarding berhasil",
"kyc": { ... },
"children": [ { ... } ]
}
```

### **9.4 Verifikasi KYC Terpisah** 

**PUT** `/api/v1/admin/kyc/{id}/verifikasi` 

**Request Body** 

```
{
"status": "approved",
"catatan": "Data valid, diterima"
}
```

#### **Enum Status** 

`approved` , `rejected` , `pending` 

### **9.5 Verifikasi Siswa Data Terpisah** 

**PUT** `/api/v1/admin/siswa/{id}/verifikasi` 

#### **Request Body** 

```
{
"status": "approved",
"catatan": "Data anak valid"
}
```

## **10. Health Check** 

### **10.1 Health** 

**GET** `/health` 

**Tanpa autentikasi** . 

#### **Response 200** 

```
{
"status": "ok"
}
```

## **11. Collection & Environment Postman** 

File Postman tersedia di folder `postman/` : 

`postman/SIMAS.postman_collection.json` — koleksi request lengkap. 

- `postman/SIMAS.postman_environment.json` — environment variables (base URL, token 

- per role, ID dinamis). 

### **Cara Import** 

1. Buka Postman → **Import** → pilih kedua file di atas. 

2. Pilih environment **SIMAS Auto Environment** . 

3. Jalankan request sesuai alur (login dulu untuk mengisi token). 

### **Token Variables** 

|**Variable**|**Kegunaan**|
|---|---|
|`access_token`|Token default (diisi oleh request login terakhir)|
|`refresh_token`|Refresh token|
|`temp_token`|Token sementara setelah internal login pertama|
|`super_admin_token`|Token super admin|
|`admin_sekolah_token`|Token admin sekolah|
|`tenaga_pendidik_token`|Token tenaga pendidik|
|`wali_murid_token`|Token wali murid|



### **ID Variables** 

|**Variable**|**Kegunaan**|
|---|---|
|`sekolah_id`|UUID sekolah|
|`tracking_code`|Kode tracking sekolah|
|`pendidik_id`|UUID tenaga pendidik|
|`jadwal_id`|UUID jadwal mengajar|
|`kyc_id`|UUID KYC|
|`siswa_id`|UUID siswa data|



## **12. Kode Error & Handling** 

Semua error response mengikuti format: 

```
{
}
```

- <mark>`"code": "invalid_request",`</mark> 

> <mark>`"message": "..."`</mark> 

**Auth Error Codes** 

|**Code**|**HTTP**|**Penjelasan**|
|---|---|---|
|`invalid_credentials`|401|Email/password atau NIP/NUPTK salah|
|`email_not_verified`|403|Email belum diverifikasi via OTP|
|`invalid_otp`|400|OTP salah atau kedaluwarsa|
|`resend_cooldown`|429|Tunggu sebelum resend OTP|
|`email_already_exists`|409|Email sudah terdaftar|
|`password_mismatch`|400|Password dan konfirmasi tidak cocok|
|`kebijakan_not_agreed`|400|Belum menyetujui kebijakan|
|`invalid_google_token`|401|Token Google tidak valid|
|`weak_password`|400|Password tidak memenuhi kebijakan|
|`unauthorized`|401|Tidak terautentikasi|
|`forbidden`|403|Tidak memiliki role yang sesuai|



### **Sekolah Error Codes** 

|**Code**|**HTTP**|**Penjelasan**|
|---|---|---|
|`sekolah_not_found`|404|Sekolah tidak ditemukan|
|`tracking_not_found`|404|Tracking code tidak ditemukan|
|`invalid_invitation`|400|Invitation token tidak valid atau kedaluwarsa|
|`email_mismatch`|400|Email invitation tidak cocok|
|`already_registered`|409|Akun sudah terdaftar|
|`invalid_status`|400|Status transisi tidak valid|



### **Pendidik Error Codes** 

|**Code**|**HTTP**|**Penjelasan**|
|---|---|---|
|`not_found`|404|Pendidik tidak ditemukan|
|`pendidik_exists`|409|NIP atau NUPTK sudah terdaftar|
|`jadwal_tabrakan`|409|Jadwal bertabrakan|
|`invalid_jadwal`|400|Jadwal tidak valid|
|`not_wali_kelas`|403|Bukan wali kelas|



**Onboarding Error Codes** 

|**Code**|**HTTP**|**Penjelasan**|
|---|---|---|
|`kyc_already_exists`|409|Data KYC sudah pernah disubmit|
|`kyc_not_found`|404|Data KYC tidak ditemukan|
|`siswa_data_already_exists`|409|Data siswa sudah pernah disubmit|
|`siswa_data_not_found`|404|Data siswa tidak ditemukan|
|`invalid_status`|400|Status transisi tidak valid|



## **13. Catatan Teknis** 

- **OTP** : 6 karakter alfanumerik (campuran huruf besar A-Z dan angka 0-9) 

- **OTP Expiry** : 3 menit 

- **OTP Max Attempts** : 5 kali 

- **OTP Resend Cooldown** : 60 detik 

- **File Storage** : S3/MinIO dengan key pattern: 

   - Sekolah: `sekolah/{sekolah_id}/legalitas/{field}.pdf` 

   - KYC Foto: `kyc/{user_id}/foto/{filename}` 

- **Presigned URL** : Valid selama 15 menit 

- **Rate Limiting** : Redis-based (login, register, verify_otp, resend_otp, oauth, refresh) 

- **State Log** : Audit trail tersimpan di `sekolah_state_log` 

- **JWT Access Token** : Expires 1 jam 

- **JWT Refresh Token** : Expires 30 hari 

- **Password Policy** : Min 8 karakter, uppercase, lowercase, angka, simbol 

- **KYC Flow** : Foto selfie di page 1 (disimpan temporary di mobile), data KTP di page 2. 

- Dikirim bersamaan via `multipart/form-data` ke `POST /api/v1/mobile/kyc/lengkap` 

- **KYC DB Constraints** : CHECK constraint untuk `jenis_kelamin` ( `Laki-laki` , `Perempuan` ), `status_perkawinan` ( `Belum Kawin` , `Kawin` , `Cerai Hidup` , `Cerai Mati` ), `kewarganegaraan` ( `WNI` , `WNA` ) 

#### _Dokumen ini terakhir diperbarui: September 2026_ 

