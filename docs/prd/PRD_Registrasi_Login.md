**EKSTRAK DARI PRD SIMAS — SISTEM MANAJEMEN SISWA**

**Modul Registrasi & Login** 

*Seluruh Role: Sekolah, Admin Sekolah, Orang Tua, Guru, Admin SIMAS*

Dokumen ini merupakan ekstrak fokus dari PRD SIMAS utama, memuat khusus proses pendaftaran akun (registrasi) dan autentikasi (login) untuk setiap peran pengguna. Detail menu & konten dashboard pasca-login (mis. Beranda, Presensi, Rekap, Tugas SIMAS, dsb.) TIDAK dibahas di sini — dokumen ini murni membahas bagaimana setiap peran membuat akun dan masuk ke sistem. ID Functional Requirement (FR-xx) dipertahankan sama seperti pada PRD utama untuk keperluan penelusuran (traceability).

# **1\. Aktor Terkait**

| Aktor | Deskripsi Singkat |
| ----- | ----- |
| **Sekolah (calon pengguna)** | Pihak sekolah yang mengajukan pendaftaran akun SIMAS, baik diinisiasi sendiri maupun oleh Super Admin SIMAS. |
| **Admin Sekolah**  | Akun tingkat sekolah (identitas memakai nama sekolah) yang login untuk mengelola operasional sistem sekolah. |
| **Orang Tua dan Wali Siswa** | Pengguna aplikasi mobile SIMAS yang mendaftar & login untuk memantau anak, melalui Email/WhatsApp dan Google OAuth. |
| **Guru (Guru Mapel dan Wali Kelas)** | Login menggunakan NIP & Kata Sandi yang dikirimkan sistem setelah didaftarkan oleh Admin Sekolah. |
| **Admin SIMAS** | Admin Pusat yang login untuk mendaftarkan atau menyetujui akun sekolah baru pada platform. |

# **2\. Definisi & Istilah Terkait**

| Istilah | Definisi |
| ----- | ----- |
| **NPSN** | Nomor Pokok Sekolah Nasional pengenal unik yang digunakan untuk menyelaraskan/membedakan sekolah saat registrasi. |
| **OTP** | One-Time Password kode verifikasi sekali pakai yang dikirim ke email saat registrasi manual orang tua, berlaku 3 menit dengan opsi kirim ulang (resend). |
| **SSO / Google OAuth** | Single Sign-On metode login/registrasi menggunakan akun Google; tetap memerlukan input & validasi nomor telepon sebelum masuk ke aplikasi. |
| **KYC** | Know Your Customer proses verifikasi identitas orang tua melalui upload KTP (OCR) dan verifikasi wajah (face KYC), sebagai syarat penyelesaian registrasi. |
| **OCR** | Optical Character Recognition teknologi pembacaan otomatis data dari dokumen (KTP) menjadi data teks terstruktur. |
| **NIK / KK** | Nomor Induk Kependudukan atau Kartu Keluarga data anak yang diinput/diunggah orang tua saat registrasi, divalidasi oleh Admin atau TU sekolah. |
| **NIP** | Nomor Induk Pegawai atau Pendidik digunakan sebagai kredensial login guru dan wali kelas (bersama kata sandi). |
| **SMTP** | Simple Mail Transfer Protocol protokol pengiriman email, digunakan untuk mengirim kredensial login awal guru dan notifikasi verifikasi. |
| **AllPayGo** | Payment gateway yang diusulkan untuk memproses pembayaran langganan sekolah secara penuh (full), selain opsi pembayaran manual. |
| **SLA** | Service Level Agreement target waktu layanan, mis. validasi data anak oleh Admin/TU maksimal 1x24 jam kerja. |

| Aktor | Kredensial Login | Verifikasi Utama | Status |
| ----- | ----- | ----- | ----- |
| **Super Admin SIMAS** |  Email dan Kata Sandi |  Autentikasi kredensial | Confirmed |
| **Admin Sekolah** |  Email Sekolah dan Kata Sandi |  OTP email 3 menit dan verifikasi pengajuan Sekolah | Confirmed |
| **Orang Tua** |  No WhatsApp atau email, Kata sandi atau Google OAuth |  OTP email 3 menit, OCR KTP,     KYC, dan validasi data anak oleh Admin/TU | Confirmed |
| **Guru dan Wali Kelas** |  NIP atau NUPTK dan Kata sandi |  Data guru divalidasi Admin     sekolah, kredensial dikirim via SMTP | Confirmed |

# **3\. Alur Proses Registrasi & Login per Role**

## **3.1 Registrasi Akun Sekolah**

1. Sekolah membuka website SIMAS

2. Sistem menampilkan landing page SIMAS

3. Sekolah diarahkan untuk melakukan pembayaran manual

4. Sekolah diarahkan ke WhatsApp untuk meminta link registrasi

5. SIMAS memberikan link registrasi (aktif selama 7 hari)

6. Sekolah mendapatkan link unique dari SIMAS melalui WhatsApp, halaman register diakses pada website SIMAS.

7. Sekolah diminta untuk membuat akun dengan menginput:

* Nama Sekolah

* Nomor WhatsApp aktif

* Email Sekolah

* Kata Sandi (minimal 8 karakter, 1 huruf kecil dan besar, 1 angka, dan karakter (\!@\#\$%&\*))

8. Sekolah diminta melakukan verifikasi OTP melalui email.

9. Setelah OTP berhasil diverifikasi, sekolah masuk ke halaman pengajuan sekolah dengan mengisi formulir.

10. Sekolah melakukan pengajuan dengan mengisi formulir berikut:

* Nomor NPSN (8 digit)

* Nama sekolah 

* Jenjang sekolah (SD/MI, SMP/MTS, SMA/SMK/MA/MAK)

* Titik Koordinat dan Lokasi Peta (latitude dan longitude)

* Alamat Lengkap Sekolah

* Jumlah Siswa (Saat ini)

* Jumlah Tenaga Pendidik

* Unggah Foto Gedung Sekolah (format JPG dan PNG) (Max 3MB)

* Unggah Logo Sekolah (format JPG dan PNG) (Max 3MB)

* Ceklis syarat dan ketentuan yang berlaku (jika tidak di ceklis button kirim formular tidak dapat dikirim).

11. Sekolah mengunggah dokumen legalitas, yaitu:

* Akta Pendirian Yayasan (format PDF) (Max 3MB)

* Nomor Induk Berusaha (NIB) (format PDF) (Max 3MB)

* Surat Keputusan Pendirian Sekolah (SKPS) (format PDF) (Max 3MB)

* Surat Izin Operasional Sekolah (format PDF) (Max 3MB)

* Ceklis pernyataan hukum dan keabsahan berkas (jika tidak di ceklis maka button unggah dokumen legalitas tidak dapat dikirim). 

12. Sekolah menunggu proses verifikasi oleh Admin SIMAS 

13. Sistem menentukan hasil verifikasi:

* Jika **Disetujui,** akun sekolah sudah dapat digunakan.

* Jika **Perlu Revisi Dokumen,** Sekolah harus memperbaiki atau melengkapi data pengajuan dan mengajukan ulang.


## **3.2 Login Admin Sekolah** 

Setelah akun aktif, Admin Sekolah login menggunakan email yang terdaftar dan kata sandi. Identitas akun Admin Sekolah memakai nama sekolah (bukan nama personal), dengan Profile: nama sekolah, domisili, email sekolah, dan NPSN Sekolah.

## **3.3 Register dan Verifikasi Orang Tua** 

## 	Berlaku bagi user yang belum memiliki akun. Jika menggunakan SSO (Google), sistem tetap meminta input nomor telepon terlebih dahulu dan tidak langsung meloloskan user masuk ke aplikasi. Sistem dapat memvalidasi keaktifan nomor WhatsApp melalui layanan WA checker pihak ketiga (berbayar, estimasi USD 1 per 10.000 request).

**A. Register Manual**

1. Menampilkan halaman register, user register dengan menginputkan Nama lengkap, Email, Nomor WhatsApp, Kata sandi serta Konfirmasi kata sandi.

2. Ceklis syarat dan kebijakan yang berlaku, maka button daftar dapat diklik.

3. User menerima kode OTP melalui email.

4. User memasukkan kode OTP melalui halaman verifikasi, kode berlaku 3 menit (hitung mundur) dengan opsi resend kode jika waktu habis (alphanumeric 6 karakter).

5. Apakah verifikasi berhasil? Jika Tidak, kembali ke Langkah input kode OTP. Jika Ya, lanjut ke alur verifikasi identitas.

**B. Register via Google (OAuth)**

1. Register menggunakan akun google

2. Meminta user untuk cek nama dan menginput nomor whatsapp

3. Jika data sudah benar, ceklis syarat dan kebijakan. Maka dapat lanjut ke tahap verifikasi identitas.

**C. Alur Upload Data dan Verifikasi** 

1. Menampilkan halaman verifikasi identitas.

2. User scan KTP (OCR) 

3. Preview data KTP dengan menampilkan hasil scan KTP.

4. Menampilkan kolom NIK, Nama lengkap, Tempat lahir, Tanggal lahir, Jenis kelamin, Agama, Status perkawinan (Belum Kawin, Kawin, Cerai Hidup, Cerai Mati), Pekerjaan, Kewarganegaraan, Alamat, RT, RW, Provinsi, Kota/Kabupaten, Kecamatan, Kelurahan, Kode pos.

5. Verifikasi wajah (KYC) dengan syarat yang berlaku seperti (Senyum, Tengok Kanan dan Kiri, Hadap depan).

6. Dengan panduan verifikasi seperti Posisi wajah 30-40 cm dari layar, Pencahayaan terang, Tanpa aksesoris, Posisi sejajar lurus kamera.

7. Pemilihan sekolah anak.

8. Memasukkan data anak (NIK Anak(16 digit), NISN(10 digit), Nama Lengkap, Tempat lahir, Tanggal lahir, Jenis kelamin (Perempuan dan Laki-Laki), Agama(Islam, Kristen Protestan, Kristen Katolik, Hindu, Buddha, Konghucu), Kewarganegaraan(WNI dan WNA), Alamat lengkap. 

9. Menampilkan preview data anak dan meminta user untuk mengunggah KK (format JPG dan PNG max 3MB)).

10. Jika ingin menambah data anak dalam 1 lingkup sekolah (lebih dari 1 anak) maka mengisi kembali data anak yaitu (NIK Anak(16 digit), NISN(10 digit), Nama Lengkap, Tempat lahir, Tanggal lahir, Jenis kelamin (Perempuan dan Laki-Laki), Agama(Islam, Kristen Protestan, Kristen Katolik, Hindu, Buddha, Konghucu), Kewarganegaraan(WNI dan WNA), Alamat lengkap.

11. Jika ingin menambah data sekolah 1 anak 1 sekolah (lebih dari 1 anak dan 1 sekolah) maka orang tua di arahkan untuk memilih sekolah. Selanjutnya mengisi kembali data anak yaitu (NIK Anak(16 digit), NISN(10 digit), Nama Lengkap, Tempat lahir, Tanggal lahir, Jenis kelamin (Perempuan dan Laki-Laki), Agama(Islam, Kristen Protestan, Kristen Katolik, Hindu, Buddha, Konghucu), Kewarganegaraan(WNI dan WNA), Alamat lengkap.

12. Menampilkan preview data anak seperti NIK anak, NISN, Nama lengkap, Tempat lahir, Tanggal lahir, Jenis kelamin, Agama, Kewarganegaraan, Alamat lengkap, Jenjang pendidikan, Nama sekolah.

13. Menunggu semua data divalidasi oleh Admin Sekolah, dan Link verifikasi ditunggu selama 1x24 jam kerja.

14. Apakah verifikasi data berhasil? Jika Tidak, menerima notifikasi via email dengan status “Verifikasi Gagal” (dan diberikan catatan yang perlu diperbaiki), (kembali ke halaman meminta upload data kembali). Jika Ya, menerima notifikasi melalui email dengan status “Verifikasi Berhasil”.

15. Akun orang tua terhubung dengan data anak. Selesai.

**Catatan**

Sistem mengirimkan notifikasi email 7 hari sebelum akun dihapus apabila orang tua belum menyelesaikan upload data verifikasi, akun otomatis dihapus/hilang apabila dalam waktu maksimal 30 hari sejak registrasi belum menyelesaikan upload data.

## **3.5 Login Orang tua**

## 	User membuka aplikasi SIMAS, lalu sistem menampilkan halaman onboarding, sistem menentukan apakah user sudah memiliki akun. Jika sudah, dilanjutkan ke alur login berikutnya. Jika belum, lanjut ke alur registrasi.

1. ## Menampilkan halaman login dengan mengisi No Whatsapp dan Kata sandi. Jika kata sandi tidak sesuai maka user tidak dapat login. 

2. User dapat login melalui OAuth google yang terdapat pada halaman login dengan memakai email yang telah terdaftar.  
3. Apakah data valid? Jika Tidak, kembali ke halaman login. Jika Ya, menampilkan halaman dashboard user orang tua.  
4. Jika user lupa kata sandi, maka user dapat mengakses lupa kata sandi yang ada pada halaman login. Dengan memasukan email yang terdaftar, jika email tersebut valid terdaftar maka user mendapatkan kode otp dan memasukan kode otp tersebut lalu user dapat memasukan kata sandi baru dan mengkonfirmasi kata sandi tersebut.

**Catatan**

Jika login menggunakan SSO (Google) dan akun atau nomor telepon belum lengkap, sistem akan meminta kelengkapan data terlebih dahulu.

## **3.6 Login Guru Wali Kelas dan Guru Mapel** 

**A. Prasyarat: Pembuatan Akun Guru oleh Admin Sekolah**

	Guru dan Wali kelas tidak melakukan registrasi mandiri. Akun dibuatkan oleh Admin Sekolah melalui menu Data Master, sebagai bagian dari proses onboarding data sekolah:

1. Admin Sekolah menerima data guru dari sekolah.

2. Admin Sekolah mendaftarkan akun guru dan wali kelas secara langsung dengan mengisi field: Nama guru, No WhatsApp, NIP, Mata Pelajaran yang diampu (bisa lebih dari satu mapel), dan Kelas perwalian (bila berperan sebagai wali kelas).

3. Sistem memvalidasi seluruh field data guru

4. Sistem mengirimkan seluruh data login (NIP dan Kata sandi awal) ke email guru yang bersangkutan melalui SMTP server.

**Catatan**

Satu akun guru dapat memiliki dua peran sekaligus (Guru mapel dan Wali kelas) tanpa duplikasi akun. Status Wali kelas beserta kelas perwaliannya di atur (toggle) oleh Admin sekolah saat pendaftaran maupun perubahan data guru. Kredensial dikirim ke email, sehingga email guru yang didaftarkan Admin sekolah harus valid dan aktif agar guru dapat menerima akses.

**B. Alur Login Guru dan Wali kelas**

1. Guru membuka website SIMAS 

2. Sistem menampilkan halaman login

3. Guru dan Wali kelas menginput NIP(18 digit) atau NUPTK dan Kata sandi.

4. Jika guru lupa kata sandi, maka guru dapat mengakses lupa kata sandi yang ada pada halaman login. Dengan memasukan NIP yang terdaftar, jika NIP tersebut valid terdaftar guru mendapatkan kode otp dan memasukan kode otp tersebut lalu guru dapat memasukan kata sandi baru dan mengkonfirmasi kata sandi tersebut.

5. Sistem mengecek apakah valid? Jika Tidak, kembali ke halaman login. Dan Jika Ya, lanjut ke dashboard guru.

6. Sistem menampilkan fitur seperti: Beranda, Presensi, Rekap, Tugas SIMAS, Log aktivitas dan Akun

7. Sistem menampilkan identitas guru pada header aplikasi yaitu nama guru.

**Catatan**

Login Guru dan Wali kelas menggunakan NIP dan Kata sandi. Berbeda dengan Orang tua yang biasanya memakai No WhatsApp, Email, atau bisa menggunakan Google OAuth

## **3.7 Login Admin SIMAS**

1. Admin membuka website SIMAS

2. Sistem menampilkan halaman login khusus Admin SIMAS

3. Admin memasukan email dan kata sandi

4. Sistem mengecek “apakah data login valid? Jika Tidak, kembali ke halaman login. Jika Ya, lanjut ke Langkah berikutnya.

5. Sistem menampilkan halaman dashboard Admin SIMAS.

   

**4\. Functional Requirements**

## **4.1 Sekolah Registrasi & Aktivasi Akun**

| ID | Deskripsi Requirement | Aktor | Prioritas | Kriteria Penerimaan |
| :---- | :---- | :---- | :---- | :---- |
| FR-01 | Pihak SIMAS atau sekolah dapat memulai pengajuan pendaftaran sekolah melalui halaman register pada website SIMAS. | Admin SIMAS, Sekolah (calon pengguna) | Must | Kedua jalur (diajukan oleh SIMAS maupun oleh sekolah langsung) menghasilkan record pengajuan yang sama strukturnya. |
| FR-02 | Formulir pengajuan sekolah memuat field: Nomor NPSN, Nama Sekolah, Jenjang Pendidikan (SD/MI, SMP/MTS, SMA/SMK/MA/MAK), Titik Koordinat dan Lokasi Peta, Data Admin Sekolah (NIP, Nama, No WhatsApp aktif, Email), Jumlah Siswa (saat ini), jumlah tenaga pendidik (saat ini), Alamat Lengkap dan Foto Gedung Sekolah dan logo (format PNG dan JPG). | Sekolah (calon pengguna) | Must | Seluruh field wajib diisi & tervalidasi (format NPSN, format email, ukuran file foto) sebelum pengajuan dapat disubmit. |
| FR-03 | Sistem menggunakan NPSN sebagai pengenal unik untuk menyelaraskan/membedakan sekolah, terutama bila terdapat nama sekolah yang sama dalam satu wilayah. | Sistem | Must | Sistem menolak pengajuan dengan NPSN yang sudah terdaftar sebelumnya (duplikat). |
| FR-04 | Admin SIMAS meninjau & memverifikasi pengajuan sekolah,. Jika tidak valid, pengajuan dikembalikan ke sekolah untuk direvisi atau dilengkapi. | Admin SIMAS | Must | Status pengajuan (menunggu/diverifikasi/direvisi) tercatat & terlihat oleh sekolah pengaju. |
| FR-05 | Setelah verifikasi valid, sekolah mengunggah dokumen legalitas yaitu Akta Pendirian Yayasan, Nomor Induk Berusaha (NIB), Surat Keterangan Pendirian Sekolah, dan Surat Izin Operasional Sekolah (format PDF max 3MB). | Sekolah (calon pengguna) | Must | Sistem menyimpan keempat dokumen dalam format yang didukung (PDF) dan menandai kelengkapannya. |
| FR-06 | Setelah terverifikasi SIMAS memberikan akun kepada sekolah. Sekolah menggunakan akun tersebut untuk login ke website SIMAS. | Sistem | Must | Sekolah dapat mengelola data sekolah seperti nama guru, jadwal. |

## **4.2 Admin Sekolah Login** 

| ID | Deskripsi Requirement | Aktor | Prioritas | Kriteria Penerimaan |
| :---- | :---- | :---- | :---- | :---- |
| FR-08 | Admin sekolah login menggunakan email sekolah dan kata sandi. | Admin Sekolah | Must | Jika login gagal menampilkan pesan error dan tidak dapat mengakses dashboard.  |
| FR-09 | Identitas akun Admin Sekolah merepresentasikan profil sekolah (bukan personal), dengan field: nama sekolah, domisili, email sekolah, dan data sekolah lainnya (termasuk NPSN). | Admin Sekolah | Must | Field identitas sekolah tampil pada menu Akun dan bersumber dari data pengajuan. |

## **4.3 Orang Tua Registrasi, Login & Verifikasi** 

| ID | Deskripsi Requirement | Aktor | Prioritas | Kriteria Penerimaan |
| :---- | :---- | :---- | :---- | :---- |
| FR-23 | User membuka aplikasi SIMAS dan sistem menampilkan halaman onboarding, kemudian menentukan apakah user sudah memiliki akun. | Orang Tua, Sistem | Must | Jika sudah punya akun, sistem menampilkan halaman login, jika belum, menampilkan halaman register. |
| FR-24 | Halaman login menyediakan dua opsi: (a) Input No. WhatsApp/Email dan Kata Sandi serta konfirmasi kata sandi, atau (b) Login via Google (OAuth). | Orang Tua | Must | Jika login pada kedua opsi gagal menampilkan pesan error dan tidak dapat mengakses dashboard.   |
| **FR-25** | Bila proses login/register menggunakan SSO (mis. Google), sistem tetap meminta input nomor telepon dan tidak langsung meloloskan user masuk ke aplikasi. | Sistem | Must | Nomor telepon yang diinput divalidasi sebelum user dapat melanjutkan ke halaman berikutnya. |
| FR-26 | Sistem dapat memvalidasi keaktifan nomor WhatsApp yang diinput melalui layanan WA checker pihak ketiga. | Sistem | Could | Biaya operasional WA-checker perlu disetujui sebagai bagian anggaran sebelum diaktifkan. |
| FR-27 | Register jalur manual: user mengisi Nama, Email, No WhatsApp, Kata Sandi, dan Konfirmasi kata sandi lalu menerima kode OTP melalui email. | Orang Tua, Sistem | Must | Kode OTP dikirim ke email yang didaftarkan dalam waktu wajar (selaras NFR notifikasi). |
| FR-28 | Kode OTP registrasi berlaku selama 3 menit (hitung mundur) dengan opsi kirim ulang (resend) apabila waktu habis. | Sistem | Must | Setelah 3 menit, kode kedaluwarsa otomatis dan tombol resend aktif, resend memiliki rate limit. |
| FR-29 | Register jalur Google OAuth: sistem menampilkan data akun Google user (nama, no. telp, dan email) dan meminta user mengecek ulang kebenaran data (khususnya nama & no. telp). | Orang Tua, Sistem | Must | User dapat melanjutkan jika data sudah sesuai, atau memperbaiki data (nama & no. telp) secara manual jika belum sesuai. |
| FR-30 | Register manual maupun Google OAuth pada alur upload data yang sama setelah verifikasi/OTP/pengecekan data berhasil. | Sistem | Must | Kedua jalur registrasi menghasilkan struktur data akun orang tua. |
| FR-31 | Orang tua meng-scan foto KTP (diproses OCR) dan menjalani verifikasi wajah (face KYC) pada halaman verifikasi data. | Orang Tua, Sistem | Must | OCR & face KYC harus berhasil sebelum user dapat melanjutkan ke pemilihan sekolah. |
| FR-32 | Orang tua memilih sekolah anak dari daftar sekolah terdaftar di SIMAS. | Orang Tua | Must | Daftar sekolah bersumber dari data sekolah yang sudah aktif. |
| FR-33 | Orang tua memasukkan data anak: input manual NIK, NISN, Nama Lengkap, Tempat Lahir, Tanggal Lahir, Jenis Kelamin, Agama, Kewarganegaraan, Alamat Lengkap dan upload file Kartu Keluarga (KK). | Orang Tua | Must | Seluruh field wajib diisi & KK harus dalam format file yang didukung sebelum dapat disimpan. |
| FR-34 | Orang tua dapat menambahkan data anak lain dalam satu sesi registrasi, mendukung kombinasi: 1 anak 1 sekolah, \>1 anak 1 sekolah, dan \>1 anak beda sekolah. | Orang Tua | Must | Setiap anak tambahan mengulang langkah pemilihan sekolah & input data anak. |
| FR-35 | Setelah seluruh data anak diinput, sistem menampilkan halaman preview data yang sudah dimasukkan sebelum disubmit. | Sistem | Must | Orang tua dapat meninjau ulang seluruh data anak (dan sekolah terkait) sebelum submit final. |
| FR-36 | Setelah submit, data menunggu validasi oleh Admin Sekolah/Admin (TU), dengan SLA proses verifikasi selama 1x24 jam kerja. | Sistem, Admin Sekolah | Must | SLA dihitung sejak data disubmit hingga status verifikasi (berhasil/gagal) diterbitkan. |
| FR-37 | Orang tua menerima notifikasi hasil verifikasi (“Verifikasi Berhasil” atau “Verifikasi Gagal”) melalui email. | Sistem | Must | Status “Gagal” menyertakan arahan agar orang tua memperbaiki & mengunggah ulang data. |
| FR-38 | Jika verifikasi berhasil, akun orang tua terhubung dengan data anak dan orang tua memperoleh akses ke dashboard. | Sistem | Must | Setelah verifikasi berhasil, sistem menghubungkan akun Orang Tua dengan data anak yang telah terverifikasi dan memberikan akses ke dashboard sesuai data anak tersebut. |
| FR-39 | Jika verifikasi gagal, orang tua diarahkan kembali ke halaman upload data untuk memperbaiki & mengirim ulang. | Sistem | Must | Jika verifikasi gagal, sistem mengarahkan Orang Tua kembali mengisi data agar dapat memperbaiki data yang tidak sesuai dan mengirimkan ulang untuk proses verifikasi. |
| FR-40 | Jika orang tua sudah memiliki akun dan ingin mendaftarkan anak lain (termasuk di sekolah berbeda), tersedia fitur “Tambah Data Sekolah Anak” pada halaman Beranda. | Orang Tua | Must | Fitur ini mengulang alur upload data anak tanpa perlu registrasi akun baru. |
| FR-41 | Jika orang tua memiliki lebih dari 1 anak terdaftar, tersedia fitur “Switch Dashboard Data Anak” pada halaman Beranda untuk berpindah tampilan antar data anak. | Orang Tua | Must | Perpindahan antar data anak tidak memerlukan login ulang. |
| FR-42 | Sistem mengirimkan notifikasi email 7 hari sebelum akun dihapus apabila orang tua belum menyelesaikan proses upload data verifikasi. | Sistem | Must | Notifikasi berisi arahan jelas untuk menyelesaikan upload data sebelum batas waktu. |
| FR-43 | Akun orang tua otomatis dihapus/hilang apabila dalam waktu maksimal 30 hari sejak registrasi belum menyelesaikan upload data. | Sistem | Must | Penghapusan akun tidak menghapus data sekolah/siswa terkait yang sudah tervalidasi sebelumnya. |

## **4.4 Guru/Wali Kelas Login**

| ID | Deskripsi Requirement | Aktor | Prioritas | Kriteria Penerimaan |
| :---- | :---- | :---- | :---- | :---- |
| FR-58 | Guru/Wali Kelas login menggunakan NIP dan Kata Sandi. | Guru | Must | Kredensial awal dikirim sistem, guru dapat mengubah password melalui menu Akun. |
| FR-59 | Setelah login berhasil, sistem menampilkan identitas guru pada header: nama | Sistem | Must | Nama tampil setelah login berhasil. |
| FR-60 | Sistem membedakan hak akses berdasarkan role guru: Guru Mapel dan Wali Kelas, dapat diatur oleh Admin Sekolah. | Sistem, Admin Sekolah | Must | Satu akun guru dapat memiliki dua peran sekaligus (mengajar & wali kelas) tanpa duplikasi akun. |

## **4.5 Admin SIMAS Login & Pembuatan Akun Sekolah** 

| ID | Deskripsi Requirement | Aktor | Prioritas | Kriteria Penerimaan |
| :---- | :---- | :---- | :---- | :---- |
| FR-73 | Admin SIMAS login menggunakan Email dan Kata sandi pada halaman login khusus admin SIMAS. | Admin SIMAS | Must | Jika login gagal menampilkan pesan error dan tidak dapat mengakses dashboard.  |
| FR-74 | Admin SIMAS dapat mendaftarkan akun sekolah secara langsung dengan memasukkan data sekolah yang akan didaftarkan. | Admin SIMAS | Must | Sekolah yang didaftarkan langsung oleh Admin SIMAS tetap melalui verifikasi email. |

# **5\. Spesifikasi Field dan Format Data**

# 	Tabel berikut merinci format, jumlah digit dan karakter, dan tipe data untuk setiap field identitas yang digunakan pada proses registrasi dan login semua role. Field yang belum ditentukan standarnya secara eksplisit pada flow sumber ditandai dengan catatan asumsi atau pertanyaan terbuka.

## **5.1 Registrasi Akun Sekolah Data Pengajuan dan Legalitas Sekolah**

| Field | Digunakan Pada | Wajib/ Opsional  | Jumlah Digit dan karakter | Tipe data | Format dan Validasi | Contoh Nilai |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| No WhatsApp | Registrasi Sekolah | Wajib | 10-13 Digit | Numerik | Format Indonesia, diawali 08xx atau \+62, divalidasi dan dicek aktif via WA checker | 081234567890 atau \+6281234567890 |
| Kata Sandi | Registrasi Sekolah | Wajib | 8-16 karakter | Varchar | Kombinasi huruf besar, huruf kecil, angka, dan simbol | Sdsimas@2026 |
| Nomor NPSN | Registrasi Sekolah | Wajib | 8 Digit | Numerik | Hanya angka (0-9), harus unik, dicek terhadap sekolah yang sudah terdaftar sebelum pengajuan diterima | 40123456 |
| Nama Sekolah | Registrasi Sekolah | Wajib | Maks. 255 karakter | Varchar | Bebas huruf, angka, dan spasi. Tidak boleh kosong | SD SIMAS 01 |
| Jenjang Sekolah | Registrasi Sekolah | Wajib | \- | Enum | Salah satu dari SD, SMP, SMA | SD |
| Email Sekolah | Registrasi Sekolah, Login Admin | Wajib | Maks. 255 karakter | Varchar | Harus mengikuti format email standar: \[teks\]@\[domain\].\[ekstensi\] | Admin@sdsimas.sch.id |
| Titik koordinat  | Registrasi Sekolah | Wajib | \- | Desimal | Format longitude dan latitude | \-6.245102 dan 107.006867 |
| Alamat lengkap sekolah | Registrasi Sekolah | Wajib | Maks. 225 karakter | Varchar | Bebas huruf, angka, dan spasi. Tidak boleh kosong | Jln. Dewi Sartika No 11\. Margahayu. Bekasi Timur. Kota Bekasi. 17113 |
| Jumlah Siswa | Registrasi Sekolah | Wajib | 1-6 Digit | Numerik | Angka bulat  | 350 |
| Jumlah Tenaga Pendidik | Registrasi Sekolah | Wajib | 1-6 Digit | Numerik | Angka bulat | 50 |
| Foto Gedung Sekolah | Registrasi Sekolah | Wajib | Maks. Ukuran 3 MB | File (gambar) | Format JPG dan PNG. Ukuran maksimal file 3 MB | Gedung\_sekolah.jpg |
| Foto Logo Sekolah  | Registrasi Sekolah | Wajib | Maks. Ukuran 3 MB | File (gambar) | Format JPG dan PNG. Ukuran maks 3 MB. | Logo\_sdsukamaju.jpg |
| Akta Pendirian Yayasan | Dokumen legalitas | Wajib | Maks. Ukuran 3 MB | File (dokumen) | Format PDF | Akta\_yayasan.pdf |
| NIB (Nomor Induk Berusaha) | Dokumen Legalitas | Wajib | Maks. Ukuran 3 MB (13 Digit) | File (dokumen) | 13 Digit sesuai standar NIB nasional. Dan diunggah sebagai file dokumen | NIB.pdf |
| SK Pendirian Sekolah | Dokumen Legalitas | Wajib | Maks. Ukuran 3 MB | File (dokumen) | Format PDF | Sk\_pendirian.pdf |
| Surat izin operasional | Dokumen Legalitas | Wajib | Maks. Ukuran 3 MB | File (dokumen) | Format PDF | Izin\_operasional.pdf |
| Metode Payment | Pembayaran Sekolah | Wajib |  | Enum | Salah satu dari manual (transfer) dan AllPayGo (payment gateway) | Manual  |
| Status verifikasi pengajuan | Verifikasi Sekolah | Sistem generate |  | Enum | Salah satu dari Menunggu, Diverifikasi, dan Dikembalikan | Diverifikasi |
| Status Payment | Pembayaran Sekolah | Sistem generate |  | Enum | Salah satu dari Menunggu, Berhasil, dan Gagal | Berhasil |

## **5.2 Login Admin Sekolah**

| Field | Digunakan Pada | Wajib/ Opsional  | Jumlah Digit dan karakter | Tipe data | Format dan Validasi | Contoh Nilai |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| Email Login | Login Admin Sekolah | Wajib | Maks. 255 karakter | Varchar | Harus mengikuti format email standar: \[teks\]@\[domain\].\[ekstensi\] | Admin@sdsimas.sch.id |
| Kata Sandi | Login Admin Sekolah | Wajib | 8-16 karakter  | Varchar | Kombinasi huruf besar, huruf kecil, angka, dan simbol | Sdsimas@2026 |

# 

# 

# 

# **5.3 Register Orang Tua dan Wali**

| Field | Digunakan Pada | Wajib/ Opsional  | Jumlah Digit dan karakter | Tipe data | Format dan Validasi | Contoh Nilai |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| Nama Lengkap Orang tua | Registrasi Manual | Wajib | Maks. 255 karakter | Varchar | Bebas huruf dan spasi, tanpa angka | Arya MAulana |
| Email Orang tua | Registrasi Manual | Wajib | Maks. 255 karakter | Varchar | Format email standar. | Arya@gmail.com |
| Nomor WhatsApp | Registrasi manual, Login, SSO | Wajib | 10-13 Digit | Numerik | Format Indonesia, diawali 08xxx atau \+62. Divalidasi format, dan di cek aktif via WA checker | \+62 88791986512 |
| Kata Sandi | Registrasi Manual | Wajib | 8-16 karakter | Varchar | Wajib kombinasi huruf besar, huruf kecil, angka, dan symbol | Arya@bekasi12 |
| Kode OTP | Verifikasi Registrasi | Wajib (saat verifikasi) | 6 Digit angka dan huruf | Alphanumeric | Berlaku 3 menit, sekali pakai, dikirim melalui email. | 5AB 955 |
| Data Google OAuth  | Register via Google  | Wajib (jalur OAuth) | \- | \- | Diambil otomatis dari akun Google, berisi google token | Google token |
| OCR KTP | Upload Data KTP | Wajib | Maks. Ukuran 3 MB | File (gambar) | Format JPG dan PNG. Ukuran maks 3 MB. | KTP\_arya.jpg |
| Hasil OCR KTP  | Upload Data KTP | Sistem generate |  | Numerik dan Varchar | Diekstraksi otomatis dari foto KTP. Dengan field (NIK, Nama lengkap, Tanggal lahir, Tempat lahir, Jenis kelamin, Status perkawinan, Kewarganegaraan, Alamat, RT/RW, Provinsi, Kota/Kabupaten, Kecamatan, Kelurahan, Kode pos). | (3510243006730004, Arya Maulana, 30 Juni 1973, Banyuwangi, Laki-laki, Belum Kawin, WNI, Dusun Krajan, 001/002, Jawa Timur, Banyuwangi, Licin, Kluncing, 68454). |
| Verifikasi Wajah (KYC) | Upload Data KYC | Wajib | Maks. Ukuran 3 MB | File (gambar) | Foto selfie real-time (liveness), dicocokkan dengan foto KTP. | KYC\_arya.jpg |
| Sekolah Anak | Pemilihan Sekolah | Wajib | \- | Varchar | Dipilih dari daftar sekolah yang sudah aktif di SIMAS  | SD SIMAS 01  |
| NIK Anak | Input Data Anak | Wajib | 16 Digit | Numerik | Sesuai standar NIK nasional (Dukcapil) | 32010112345670001 |
| NISN Anak | Input Data Anak | Wajib | 10 Digit | Numerik | Sesuai  | 0087654321 |
| Nama Anak | Input Data Anak | Wajib | Maks. 255 karakter | Varchar | Bebas huruf dan spasi | Muhammad Rayhan Pratama |
| Tempat Lahir | Input Data Anak | Wajib | Maks. 255 karakter | Varchar | Bebas huruf dan spasi | Banyuwangi |
| Tanggal Lahir Anak | Input Data Anak | Wajib | Format DD/MM/YYYY | Date | Dipilih melalui date picker, bukan input manual | 14/05/2012 |
| Jenis Kelamin | Input Data Anak | Wajib | \- | Varchar | Dipilih melalui gender picker | Laki-laki atau Perempuan |
| Agama | Input Data Anak | Wajib | \- | Varchar | Dipilih melalui region picker | Islam, Kristen Protestan, Katolik, Hindu, Buddha, Konghucu |
| Kewarganegaraan | Input data Anak | Wajib | \- | Varchar | Dipilih melalui citizenship picker | WNI dan WNA |
| Alamat Lengkap | Input Data Anak | Wajib | Maks. 255 karakter | Varchar | Bebas huruf, angka, symbol dan spasi. | Jalan Raya Situbondo No.186, Seligiri, Desa Ketapang, Kecamatan Kalipuro, Kabupaten Banyuwangi, Jawa Timur, 68455\. |
| Unggah Kartu Keluarga | Input Data Anak | Wajib | Maks. Ukuran 3 MB | File (dokumen) | Format PDF | Kk\_keluarga\_rayhan.pdf |
| Status Verifikasi Data Anak | Verifikasi Admin Sekolah | Sistem generate | \- | Enum | Salah satu dari Menunggu, Verifikasi berhasil, Verifikasi gagal | Menunggu, Verifikasi Berhasil, Verifikasi Gagal |

# **5.4 Login Orang Tua dan Wali** 

| Field | Digunakan Pada | Wajib/ Opsional  | Jumlah Digit dan karakter | Tipe data | Format dan Validasi | Contoh Nilai |
| ----- | ----- | ----- | :---- | ----- | ----- | ----- |
| Email | Login Orang tua | Wajib | Maks. 255 karakter | Varchar | Format email standar. | \[teks\]@\[domain\].\[ekstensi |
| No. WhatsApp | Login Orang tua | Wajib | 10-13 Digit | Numerik | Format Indonesia, diawali 08xx atau \+62, divalidasi dan dicek aktif via WA checker | 081234567890 atau \+6281234567890 |
| Kata Sandi | Login orang tua | Wajib | 8-16 karakter | Varchar | Sama dengan kata sandi yang dibuat saat registrasi. Wajib kombinasi huruf besar, huruf kecil, angka, dan simbol | Arya@bekasi12 |

# 

# **5.5 Register Guru dan Wali Kelas oleh Admin Sekolah**

| Field | Digunakan Pada | Wajib/ Opsional  | Jumlah Digit dan karakter | Tipe data | Format dan Validasi | Contoh Nilai |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| Nama Lengkap Guru | Register Guru oleh Admin Sekolah | Wajib | Maks. 255 karakter | Varchar | Sama dengan email yang didaftarkan pada saat registrasi | Arya@gmail.com |
| NIP atau NUPTK | Register Guru oleh Admin Sekolah | Wajib | 18 Digit (NIP) dan 16 Digit (NUPTK) | Numerik | Format NIP (8 digit TTL, 6 digit TMT CPNS, 1 digit jenis kelamin, 3 digit nomor urut). Format NUPTK (4 digit kode unik, 3 digit kode wilayah, 1 digit jenis kelamin, 8 digit nomor urut) | NIP(19850315 201001 1 003\) NUPTK(4536 761 2 00045612\) |
| Role Picker  | Register Guru oleh Admin Sekolah | Wajib | \- | Boolean | Pemilihan peran sebagai Guru atau Wali Kelas | Guru atau Wali Kelas |
| Jenis Kelamin | Register Guru oleh Admin Sekolah | Wajib | \- | Varchar | Pemilihan jenis kelamin Laki-laki atau Perempuan | Laki-laki atau Perempuan |
| Tempat Lahir | Register Guru oleh Admin Sekolah | Wajib | Maks. 255 karakter | Varchar | Bebas huruf dan spasi | Jakarta Barat |
| Tanggal Lahir | Register Guru oleh Admin Sekolah | Wajib | Format DD/MM/YYYY | Date | Dipilih melalui date picker, bukan input manual | 24/04/1996 |
| Agama | Register Guru oleh Admin Sekolah | Wajib | \- | Varchar | Dipilih melalui region picker | Islam, Kristen Protestan, Katolik, Hindu, Buddha, Konghucu |
| Alamat | Register Guru oleh Admin Sekolah | Wajib | Maks. 255 karakter | Varchar | Bebas huruf, angka, symbol dan spasi. | Jl. Raya Pos Pengumben No.21, RT.10/RW.3, Srengseng, Kec. Kembangan, Kota Jakarta Barat, Daerah Khusus Ibukota Jakarta 11630 |
| No Telepon | Register Guru oleh Admin Sekolah | Wajib | 10-13 Digit | Numerik | Format Indonesia, diawali 08xxx atau \+62. Divalidasi format, dan di cek aktif via WA checker | \+62 88124986512 |
| Status Kepegawaian | Register Guru oleh Admin Sekolah | Wajib | \- | Varchar | Bentuk fitur Dropdown dengan pemilihan status honorer atau PNS | Honorer atau PNS |
| Jabatan | Register Guru oleh Admin Sekolah | Wajib | \- | Varchar | Bentuk fitur Dropdown dengan pemilihan jabatan sebagai Guru, Wali kelas, Staff TU, dan Kepala Sekolah. | Guru, Wali kelas, Staff TU, dan Kepala Sekolah. |
| Mata Pelajaran | Register Guru oleh Admin Sekolah | Wajib | \- | Varchar | Penginputan mata pelajaran yang diampu (bisa lebih dari 1 mata Pelajaran) | Jadwal mata Pelajaran yang diampu |
| Kelas Perwalian (Wali Kelas) | Register Guru oleh Admin Sekolah | Wajib | \- | Varchar | Penginputan kelas perwalian | A,B,C atau 1A, dan karakter |
| Guru Pengampu | Register Guru oleh Admin Sekolah | Wajib | \- | Varchar | Penginputan kelas yang diampu (bisa lebih dari 1 kelas)  | Jadwal kelas yang diampu |
| Kewarganegaraan | Register Guru oleh Admin Sekolah | Wajib | \- | Varchar | Pemilihan kewarganegaraan guru | WNI atau WNA |
| Foto Profile | Register Guru oleh Admin Sekolah | Wajib | Maks. Ukuran 3 MB | File (gambar) | Format JPG dan PNG. Ukuran maksimal file 3 MB | foto\_guru.jpg |
| Status Guru | Register Guru oleh Admin Sekolah | Wajib | \- | Varchar | Penentuan status guru aktif dan tidak aktif (cuti) | Aktif dan Tidak aktif |

# **5.6 Login Guru dan Wali Kelas**

| Field | Digunakan Pada | Wajib/ Opsional  | Jumlah Digit dan karakter | Tipe data | Format dan Validasi | Contoh Nilai |
| ----- | ----- | ----- | :---- | ----- | ----- | ----- |
| NIP atau NUPTK | Login Guru | Wajib | 18 Digit (NIP) dan 16 Digit (NUPTK) | Numerik | Format NIP (8 digit TTL, 6 digit TMT CPNS, 1 digit jenis kelamin, 3 digit nomor urut). Format NUPTK (4 digit kode unik, 3 digit kode wilayah, 1 digit jenis kelamin, 8 digit nomor urut) | NIP(19850315 201001 1 003\) NUPTK(4536 761 2 00045612\) |
| Kata Sandi | Login Guru | Wajib | 8-16 karakter | Varchar | Sama dengan kata sandi yang dibuat saat registrasi. Wajib kombinasi huruf besar, huruf kecil, angka, dan simbol | Arya@bekasi12 |

# **5.7 Login Super Admin SIMAS**

| Field | Digunakan Pada | Wajib/ Opsional  | Jumlah Digit dan karakter | Tipe data | Format dan Validasi | Contoh Nilai |
| ----- | ----- | ----- | :---- | ----- | ----- | ----- |
| Email | Login Super Admin | Wajib | Maks. 255 karakter | Varchar | Format email standar. | \[teks\]@\[domain\].\[ekstensi\] |
| Kata Sandi | Login Super Admin | Wajib | 8-16 karakter | Varchar | Sama dengan kata sandi yang dibuat saat registrasi. Wajib kombinasi huruf besar, huruf kecil, angka, dan simbol | Simas@bekasi30 |

# **6\. Pertanyaan Terbuka Terkait Registrasi & Login**

1. Kenapa pengajuan sekolah memerlukan dua jenis verifikasi (online vs offline) — apa kriteria pemilihannya, dan siapa yang menentukan?

2. Dokumen legalitas sekolah sudah ditentukan (Akta Pendirian Yayasan, NIB, SK Pendirian Sekolah, Surat Izin Operasional) — masih perlu konfirmasi final ke narahubung terkait (“Pak Heri”) apakah daftar ini sudah lengkap.

3. Skema konfirmasi pembayaran sekolah: apakah berbasis langganan otomatis (recurring) atau transfer manual per periode?

4. Skema langganan (subscription) SIMAS dilakukan secara bulanan atau tahunan? Bagaimana mekanismenya bila sekolah berhenti berlangganan di tengah periode aktif?

5. Apakah validasi keaktifan nomor WhatsApp via WA-checker berbayar (\~USD 1/10.000 request) wajib diaktifkan sejak MVP, mengingat ada implikasi biaya operasional?

6. Jika user login/register via SSO (Google), apa fungsi input nomor telepon yang tetap diminta jika tidak langsung meloloskan user masuk ke aplikasi?

7. Apakah kode OTP registrasi (3 menit) menggunakan mekanisme yang sama dengan kode verifikasi lupa password, atau terpisah?

8. Bagaimana kebijakan retensi data anak yang sudah sempat disubmit apabila akun orang tua terhapus otomatis (30 hari) sebelum verifikasi selesai — apakah data tersebut ikut terhapus atau tetap tersimpan untuk pengajuan ulang?

