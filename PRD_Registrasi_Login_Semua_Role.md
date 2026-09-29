EKSTRAK DARI PRD SIMAS — SISTEM MANAJEMEN SISWA

# Modul Registrasi & Login

Seluruh Role: Sekolah, Admin Sekolah, Orang Tua, Guru, Super Admin SIMAS

Dokumen ini merupakan ekstrak fokus dari PRD SIMAS utama, memuat khusus proses pendaftaran akun (registrasi) dan autentikasi (login) untuk setiap peran pengguna. Detail menu & konten dashboard pasca-login (mis. Beranda, Presensi, Rekap, Tugas SIMAS, dsb.) TIDAK dibahas di sini — dokumen ini murni membahas bagaimana setiap peran membuat akun dan masuk ke sistem. ID Functional Requirement (FR-xx) dipertahankan sama seperti pada PRD utama untuk keperluan penelusuran (traceability).

1. Aktor Terkait

Aktor Deskripsi Singkat

Sekolah (calon pengguna) Pihak sekolah yang mengajukan pendaftaran akun SIMAS, baik diinisiasi sendiri maupun oleh Super Admin SIMAS.

Admin Sekolah Akun tingkat sekolah (identitas memakai nama sekolah) yang login untuk mengelola operasional sistem sekolah.

Orang Tua dan Wali Pengguna aplikasi mobile SIMAS yang mendaftar & login untuk memantau anak, melalui jalur manual (Email/WhatsApp) atau Google OAuth.

Guru (Guru Mapel dan Wali Login menggunakan NIP & Kata Sandi yang dikirimkan sistem setelah Kelas) didaftarkan oleh Admin Sekolah.

Super Admin SIMAS Staf internal SIMAS (Pusat) yang login untuk mendaftarkan/menyetujui akun sekolah baru pada platform.

2. Definisi & Istilah Terkait

Istilah Definisi

NPSN Nomor Pokok Sekolah Nasional — pengenal unik yang digunakan untuk menyelaraskan/membedakan sekolah saat registrasi.

OTP One-Time Password — kode verifikasi sekali pakai yang dikirim ke email saat registrasi manual orang tua, berlaku 3 menit dengan opsi kirim ulang (resend).

SSO / Google Single Sign-On — metode login/registrasi menggunakan akun Google; tetap memerlukan OAuth input & validasi nomor telepon sebelum masuk ke aplikasi.

KYC Know Your Customer — proses verifikasi identitas orang tua melalui upload KTP (OCR) dan verifikasi wajah (face KYC), sebagai syarat penyelesaian registrasi.

OCR Optical Character Recognition — teknologi pembacaan otomatis data dari dokumen (KTP) menjadi data teks terstruktur.

NIK / KK Nomor Induk Kependudukan / Kartu Keluarga — data anak yang diinput/diunggah orang tua saat registrasi, divalidasi oleh Admin/TU sekolah.

NIP Nomor Induk Pegawai/Pendidik — digunakan sebagai kredensial login guru & wali kelas (bersama kata sandi).

SMTP Simple Mail Transfer Protocol — protokol pengiriman email, digunakan untuk mengirim kredensial login awal guru & notifikasi verifikasi.

Istilah Definisi

AllPayGo Payment gateway yang diusulkan untuk memproses pembayaran langganan sekolah secara penuh (full), selain opsi pembayaran manual.

SLA Service Level Agreement — target waktu layanan, mis. validasi data anak oleh Admin/TU maksimal 1x24 jam kerja.

Aktor Kredensial Login Verifikasi Utama Status

Super Admin Email dan Kata Sandi Autentikasi kredensial Confirmed SIMAS

Admin Email Sekolah dan Kata Sandi OTP email 3 menit dan verifikasi Confirmed Sekolah pengajuan Sekolah

Orang Tua No WhatsApp atau email, Kata sandi OTP email 3 menit, OCR KTP, Confirmed atau Google OAuth KYC, dan validasi data anak oleh Admin/TU

Guru dan NIP atau NUPTK dan Kata sandi Data guru divalidasi Admin Confirmed Wali Kelas sekolah, kredensial dikirim via SMTP

3. Alur Proses Registrasi & Login per Role

### 3.1 Registrasi Akun Sekolah

1. Sekolah membuka website SIMAS
2. Sistem menampilkan landing page SIMAS
3. Sekolah diarahkan ke WhatsApp untuk meminta link registrasi
4. SIMAS memberikan link demo aplikasi, akun demo dan link registrasi (aktif selama 7 hari)
5. Jika sekolah berminat memakai sistem SIMAS, sekolah mendapatkan link registrasi dari SIMAS melalui WhatsApp.
6. Sekolah membuka halaman register pada website SIMAS.
7. Sekolah diminta untuk membuat akun dengan menginput:

- Nama Sekolah
- Nomor WhatsApp aktif
- Email Sekolah
- Kata Sandi (minimal 8 karakter, 1 huruf kecil dan besar, 1 angka, dan karakter (!@#$%&*))

8. Sekolah diminta melakukan verifikasi OTP melalui email.
9. Setelah OTP berhasil diverifikasi, sekolah masuk ke halaman pengajuan sekolah dengan mengisi formulir.
10. Sekolah melakukan pengajuan dengan mengisi formulir berikut:

- Nomor NPSN (8 digit)
- Nama sekolah
- Jenjang sekolah (SD/SMP/SMA)
- Titik Koordinat dan Lokasi Peta
- Alamat Lengkap Sekolah
- Jumlah Siswa (Saat ini)
- Jumlah Tenaga Pendidik
- Unggah Foto Gedung Sekolah (format JPG dan PNG)
- Unggah Logo Sekolah (format JPG dan PNG)

11. Sekolah mengunggah dokumen legalitas, yaitu:

- Akta Pendirian Yayasan
- Nomor Induk Berusaha (NIB)
- Surat Keputusan Pendirian Sekolah (SKPS)
- Surat Izin Operasional

12. Sekolah menunggu proses verifikasi oleh Super Admin SIMAS
13. Sistem menentukan hasil verifikasi:

- Jika Valid, Sekolah dapat melanjutkan ke proses aktivasi akun.
- Jika Tidak Valid, Sekolah harus memperbaiki atau melengkapi data pengajuan dan mengajukan ulang.

### 3.2 Aktivasi Akun Sekolah

Pendaftaran sekolah ke SIMAS dapat diajukan oleh pihak SIMAS sendiri maupun oleh sekolah secara langsung. Alurnya:

1. Setelah verifikasi dinyatakan Valid, sekolah melanjutkan ke proses pembayaran.
2. Sekolah melakukan payment dengan metode:

- Manual (transfer)
- Full AllPayGo menggunakan payment gateway

3. Sistem memeriksa status pembayaran:

- Jika payment berhasil, proses dilanjutkan ke aktivasi akun.
- Jika payment gagal, sekolah kembali ke Langkah pembayaran.

4. SIMAS memberikan hak akses akun kepada sekolah.
5. Akun sekolah diaktifkan oleh sistem.
6. Sekolah menggunakan akun tersebut untuk login ke website SIMAS.

### 3.3 Login Admin Sekolah

Setelah akun aktif, Admin Sekolah login menggunakan email dan kata sandi. Identitas akun Admin Sekolah memakai nama sekolah (bukan nama personal), dengan field: nama sekolah, domisili, email sekolah, dan data sekolah lainnya (termasuk NPSN).

### 3.4 Register dan Verifikasi Orang Tua

Berlaku bagi user yang belum memiliki akun. Jika menggunakan SSO (Google), sistem tetap meminta input nomor telepon terlebih dahulu dan tidak langsung meloloskan user masuk ke aplikasi. Sistem dapat memvalidasi keaktifan nomor WhatsApp melalui layanan WA checker pihak ketiga (berbayar, estimasi USD 1 per 10.000 request).

A. Register jalur manual

1. Menampilkan halaman register, user register dengan menginputkan Nama lengkap, Email, Nomor WhatsApp, dan Kata sandi.
2. User menerima kode OTP melalui email.
3. User memasukkan kode OTP melalui halaman verifikasi, kode berlaku 3 menit (hitung mundur) dengan opsi resend kode jika waktu habis.
4. Apakah verifikasi berhasil? Jika Tidak, kembali ke Langkah input kode OTP. Jika Ya, lanjut ke alur upload data.

B. Register via Google (OAuth)

1. Register via Google (OAuth), apakah berhasil? Jika Tidak, kembali ke halaman register. Jika Ya lanjut.
2. Menampilkan data Google user yaitu (Nama, Email)
3. Meminta user untuk cek kembali data (nama dan no telepon)
4. Apakah data sudah sesuai? Jika Tidak, user memasukan data (nama dan no telepon) dengan benar lalu kembali di cek. Jika Ya, lanjut ke alur upload data.

C. Alur Upload Data dan Verifikasi

1. Menampilkan halaman meminta upload data
2. User upload KTP (OCR) yaitu (NIK (16 digit), dan verifikasi wajah menggunakan (KYC)
3. Lanjut memilih sekolah anak.
4. Memasukkan data anak (NIK Anak(16 digit), NISN(10 digit), Nama Lengkap, Tempat lahir, Tanggal lahir, Jenis kelamin (Perempuan dan Laki-Laki), Agama(Islam, Kristen Protestan, Kristen Katolik, Hindu, Buddha, Konghucu), Kewarganegaraan(WNI dan WNA), Alamat lengkap, Unggah KK).
5. Apakah ingin tambah data anak (jika lebih dari 1)? Jika Ya, kembali ke langkah memilih sekolah (mendukung kombinasi 1 anak 1 sekolah atau lebih dari 1 anak 1 sekolah atau lebih dari 1 anak beda sekolah). Jika Tidak, lanjut ke Langkah berikutnya.
6. Menampilkan preview data yang sudah diinputkan.
7. Menunggu semua data divalidasi oleh Admin Sekolah, dan Link verifikasi ditunggu selama 1x24 jam kerja.
8. Apakah verifikasi data berhasil? Jika Tidak, menerima notifikasi via email dengan status “Verifikasi Gagal” (kembali ke halaman meminta upload data kembali). Jika Ya, menerima notifikasi melalui email dengan status “Verifikasi Berhasil”.
9. Akun orang tua terhubung dengan data anak. Selesai.

Catatan

Sistem mengirimkan notifikasi email 7 hari sebelum akun dihapus apabila orang tua belum menyelesaikan upload data verifikasi; akun otomatis dihapus/hilang apabila dalam waktu maksimal 30 hari sejak registrasi belum menyelesaikan upload data kebijakan retensi data anak/sekolah yang sudah sempat tersubmit pada akun yang terhapus ini masih menjadi pertanyaan terbuka. Jika orang tua sudah memiliki akun dan ingin mendaftarkan anak lain (termasuk di sekolah berbeda), tersedia fitur “Tambah Data Anak” pada halaman Beranda, jika memiliki lebih dari 1 anak terdaftar, tersedia fitur “Switch Data Anak” untuk berpindah tampilan antar data anak.

### 3.5 Login Orang tua

User membuka aplikasi SIMAS, lalu sistem menampilkan halaman onboarding, sistem menentukan apakah user sudah memiliki akun. Jika sudah, dilanjutkan ke alur login berikutnya. Jika belum, lanjut kea lur registrasi.

1. Menampilkan halaman login dengan dua opsi: Input No. WhatsApp atau Email dan Kata sandi, dan juga bisa Login via Google (OAuth)
2. Opsi 1: apakah data valid? Jika Tidak, kembali ke halaman login. Jika Ya, menampilkan halaman dashboard user orang tua.
3. Opsi 2: Apakah berhasil? Jika Tidak, kembali ke halaman login. Jika Ya, menampilkan halaman dashboard user orang tua.

Catatan Jika login menggunakan SSO (Google) dan akun atau nomor telepon belum lengkap, sistem akan meminta kelengkapan data terlebih dahulu.

### 3.6 Login Guru Wali Kelas dan Guru Mapel

A. Prasyarat: Pembuatan Akun Guru oleh Admin Sekolah

Guru dan Wali kelas tidak melakukan registrasi mandiri. Akun dibuatkan oleh Admin Sekolah melalui menu Data Master, sebagai bagian dari proses onboarding data sekolah:

1. Admin Sekolah menerima data guru dari sekolah.
2. Admin Sekolah mendaftarkan akun guru dan wali kelas secara langsung dengan mengisi field: Nama guru, No WhatsApp, NIP, Mata Pelajaran yang diampu (bisa lebih dari satu mapel), dan Kelas perwalian (bila berperan sebagai wali kelas).
3. Sistem memvalidasi seluruh field data guru
4. Sistem mengirimkan seluruh data login (NIP dan Kata sandi awal) ke email guru yang bersangkutan melalui SMTP server.

Catatan

Satu akun guru dapat memiliki dua peran sekaligus (Guru mapel dan Wali kelas) tanpa duplikasi akun. Status Wali kelas beserta kelas perwaliannya di atur (toggle) oleh Admin sekolah saat pendaftaran maupun perubahan data guru. Kredensial dikirim ke email, sehingga email guru yang didaftarkan Admin sekolah harus valid dan aktif agar guru dapat menerima akses.

B. Alur Login Guru dan Wali kelas

1. Guru membuka website SIMAS
2. Sistem menampilkan halaman onboarding
3. Sistem menampilkan halaman login
4. Guru dan Wali kelas menginput NIP(18 digit) dan Kata sandi
5. Sistem mengecek apakah valid? Jika Tidak, kembali ke halaman login. Dan Jika Ya, lanjut ke halaman berikutnya
6. Sistem menampilkan Menu aplikasi sesuai hak akses seperti: Beranda, Presensi, Rekap, Tugas SIMAS, dan Akun
7. Sistem menampilkan identitas guru pada header aplikasi yaitu nama, foto dan NIP

Catatan Login Guru dan Wali kelas menggunakan NIP dan Kata sandi. Berbeda dengan Orang tua yang biasanya memakai No WhatsApp, Email, atau bisa menggunakan Google OAuth

### 3.7 Login Super Admin SIMAS

1. Super Admin membuka website SIMAS
2. Sistem menampilkan halaman login khusus Super Admin SIMAS
3. Super Admin memasukan email dan kata sandi
4. Sistem mengecek “apakah data login valid? Jika Tidak, kembali ke halaman login. Jika Ya, lanjut ke Langkah berikutnya.
5. Sistem menampilkan halaman dashboar Super Admin SIMAS.
4. Functional Requirements

### 4.1 Sekolah Registrasi & Aktivasi Akun

ID Deskripsi Requirement Aktor Prioritas Kriteria Penerimaan

FR-01 Pihak SIMAS atau sekolah dapat memulai Super Admin Must Kedua jalur (diajukan oleh SIMAS pengajuan pendaftaran sekolah melalui SIMAS, maupun oleh sekolah langsung) halaman register pada website SIMAS. Sekolah (calon menghasilkan record pengajuan yang pengguna) sama strukturnya.

FR-02 Formulir pengajuan sekolah memuat field: Sekolah (calon Must Seluruh field wajib diisi & tervalidasi Nomor NPSN, Nama Sekolah, Jenjang pengguna) (format NPSN, format email, ukuran Sekolah (SD/SMP/SMA), Titik Koordinat file foto) sebelum pengajuan dapat dan Lokasi Peta, Data Admin Sekolah disubmit. (NIP, Nama, No WhatsApp aktif, Email), Jumlah Siswa (saat ini), Alamat Lengkap dan Foto Gedung Sekolah (format PNG dan JPG).

FR-03 Sistem menggunakan NPSN sebagai Sistem Must Sistem menolak pengajuan dengan pengenal unik untuk NPSN yang sudah terdaftar menyelaraskan/membedakan sekolah, sebelumnya (duplikat). terutama bila terdapat nama sekolah yang sama dalam satu wilayah.

FR-04 Super Admin SIMAS meninjau & Super Admin Must Status pengajuan memverifikasi pengajuan sekolah, baik SIMAS (menunggu/diverifikasi/dikembalikan) secara online maupun offline. Jika tidak tercatat & terlihat oleh sekolah valid, pengajuan dikembalikan ke sekolah pengaju. untuk direvisi atau dilengkapi.

FR-05 Setelah verifikasi valid, sekolah Sekolah (calon Must Sistem menyimpan keempat dokumen mengunggah dokumen legalitas yaitu Akta pengguna) dalam format yang didukung (PDF) ID Deskripsi Requirement Aktor Prioritas Kriteria Penerimaan Pendirian Yayasan, Nomor Induk dan menandai kelengkapannya, Berusaha (NIB), Surat Keterangan payment tidak dapat dimulai sebelum Pendirian Sekolah, dan Surat Izin keempat dokumen lengkap.

Operasional Sekolah (format PDF).

FR-06 Sekolah menyelesaikan proses payment Sekolah, Must Status payment (berhasil atau gagal melalui metode manual (transfer) atau Sistem atau menunggu) tercatat, sekolah penuh (full) terintegrasi dengan AllPayGo. menerima notifikasi hasil pembayaran, payment gagal mengembalikan sekolah ke langkah pembayaran.

FR-07 Setelah payment berhasil, SIMAS Sistem Must Aktivasi akun & pengiriman kredensial memberikan akun kepada sekolah. ke sekolah terjadi tanpa aksi manual Sekolah menggunakan akun tersebut tambahan dari Super Admin SIMAS untuk login ke website SIMAS. setelah payment terverifikasi.

### 4.2 Admin Sekolah Login

ID Deskripsi Requirement Aktor Prioritas Kriteria Penerimaan

FR-08 Admin sekolah login menggunakan email Admin Must Login gagal menampilkan pesan error sekolah dan kata sandi. Sekolah umum dan mengembalikan ke halaman login.

FR-09 Identitas akun Admin Sekolah Admin Must Field identitas sekolah tampil pada merepresentasikan profil sekolah (bukan Sekolah menu Akun dan bersumber dari data personal), dengan field: nama sekolah, pengajuan. domisili, email sekolah, dan data sekolah lainnya (termasuk NPSN).

### 4.3 Orang Tua Registrasi, Login & Verifikasi

ID Deskripsi Requirement Aktor Prioritas Kriteria Penerimaan

FR-23 User membuka aplikasi SIMAS dan Orang Tua, Must Jika sudah punya akun, sistem sistem menampilkan halaman onboarding, Sistem menampilkan halaman login; jika kemudian menentukan apakah user sudah belum, menampilkan halaman register. memiliki akun.

FR-24 Halaman login menyediakan dua opsi: (a) Orang Tua Must Login gagal pada kedua opsi Input No. WhatsApp/Email dan Kata menampilkan pesan error umum & Sandi, atau (b) Login via Google (OAuth). mengembalikan ke halaman login.

FR-25 Bila proses login/register menggunakan Sistem Must Nomor telepon yang diinput divalidasi SSO (mis. Google), sistem tetap meminta sebelum user dapat melanjutkan ke input nomor telepon dan tidak langsung halaman berikutnya. meloloskan user masuk ke aplikasi.

FR-26 Sistem dapat memvalidasi keaktifan Sistem Could Biaya operasional WA-checker perlu nomor WhatsApp yang diinput melalui disetujui sebagai bagian anggaran layanan WA checker pihak ketiga. sebelum diaktifkan.

FR-27 Register jalur manual: user mengisi Nama, Orang Tua, Must Kode OTP dikirim ke email yang Email, Kata Sandi, dan No. WhatsApp, Sistem didaftarkan dalam waktu wajar (selaras lalu menerima kode OTP melalui email. NFR notifikasi).

FR-28 Kode OTP registrasi berlaku selama 3 Sistem Must Setelah 3 menit, kode kedaluwarsa menit (hitung mundur) dengan opsi kirim otomatis dan tombol resend aktif; ulang (resend) apabila waktu habis. resend memiliki rate limit.

FR-29 Register jalur Google OAuth: sistem Orang Tua, Must User dapat melanjutkan jika data sudah menampilkan data akun Google user Sistem sesuai, atau memperbaiki data (nama & (nama, no. telp, email, dll) dan meminta no. telp) secara manual jika belum user mengecek ulang kebenaran data sesuai. (khususnya nama & no. telp).

ID Deskripsi Requirement Aktor Prioritas Kriteria Penerimaan

FR-30 Baik jalur manual maupun Google OAuth Sistem Must Kedua jalur registrasi menghasilkan bermuara pada alur upload data yang sama struktur data akun orang tua yang setelah verifikasi/OTP/pengecekan data identik. berhasil.

FR-31 Orang tua mengunggah foto KTP Orang Tua, Must OCR & face KYC harus berhasil (diproses OCR) dan menjalani verifikasi Sistem sebelum user dapat melanjutkan ke wajah (face KYC) pada halaman upload pemilihan sekolah. data.

FR-32 Orang tua memilih sekolah anak dari Orang Tua Must Daftar sekolah bersumber dari data daftar sekolah terdaftar di SIMAS. sekolah yang sudah aktif.

FR-33 Orang tua memasukkan data anak: input Orang Tua Must Seluruh field wajib diisi & KK harus manual NIK, Nama, Tanggal Lahir (TTL), dalam format file yang didukung dan upload file Kartu Keluarga (KK). sebelum dapat disimpan.

FR-34 Orang tua dapat menambahkan data anak Orang Tua Must Setiap anak tambahan mengulang lain dalam satu sesi registrasi, mendukung langkah pemilihan sekolah & input kombinasi: 1 anak 1 sekolah, >1 anak 1 data anak. sekolah, dan >1 anak beda sekolah.

FR-35 Setelah seluruh data anak diinput, sistem Sistem Must Orang tua dapat meninjau ulang menampilkan halaman preview data yang seluruh data anak (dan sekolah terkait) sudah dimasukkan sebelum disubmit. sebelum submit final.

FR-36 Setelah submit, data menunggu validasi Sistem, Admin Must SLA dihitung sejak data disubmit oleh Admin Sekolah/Admin (TU), dengan Sekolah hingga status verifikasi (berhasil/gagal) SLA proses verifikasi selama 1x24 jam diterbitkan. kerja.

FR-37 Orang tua menerima notifikasi hasil Sistem Must Status “Gagal” menyertakan arahan verifikasi (“Verifikasi Berhasil” atau agar orang tua memperbaiki & “Verifikasi Gagal”) melalui email. mengunggah ulang data.

FR-38 Jika verifikasi berhasil, akun orang tua Sistem Must Status akun berubah menjadi Setelah terhubung dengan data anak dan orang tua KYC hanya setelah verifikasi berhasil. memperoleh akses ke dashboard.

FR-39 Jika verifikasi gagal, orang tua diarahkan Sistem Must Riwayat pengajuan sebelumnya tetap kembali ke halaman upload data untuk tercatat untuk keperluan audit. memperbaiki & mengirim ulang.

FR-40 Jika orang tua sudah memiliki akun dan Orang Tua Must Fitur ini mengulang alur upload data ingin mendaftarkan anak lain (termasuk di anak tanpa perlu registrasi akun baru. sekolah berbeda), tersedia fitur “Tambah Data Anak” pada halaman Beranda.

FR-41 Jika orang tua memiliki lebih dari 1 anak Orang Tua Must Perpindahan antar data anak tidak terdaftar, tersedia fitur “Switch Dashboard memerlukan login ulang. Data Anak” pada halaman Beranda untuk berpindah tampilan antar data anak.

FR-42 Sistem mengirimkan notifikasi email 7 Sistem Must Notifikasi berisi arahan jelas untuk hari sebelum akun dihapus apabila orang menyelesaikan upload data sebelum tua belum menyelesaikan proses upload batas waktu. data verifikasi.

FR-43 Akun orang tua otomatis dihapus/hilang Sistem Must Penghapusan akun tidak menghapus apabila dalam waktu maksimal 30 hari data sekolah/siswa terkait yang sudah sejak registrasi belum menyelesaikan tervalidasi sebelumnya. upload data.

### 4.4 Guru/Wali Kelas Login

ID Deskripsi Requirement Aktor Prioritas Kriteria Penerimaan

FR-58 Guru/Wali Kelas login menggunakan NIP Guru Must Kredensial awal dikirim sistem; guru dan Kata Sandi. dapat mengubah password melalui menu Akun.

FR-59 Setelah login berhasil, sistem Sistem Must Ketiga elemen identitas tampil setelah menampilkan identitas guru pada header: login berhasil. nama, foto, dan NIP.

FR-60 Sistem membedakan hak akses Sistem, Admin Must Satu akun guru dapat memiliki dua berdasarkan role guru: Guru Mapel dan Sekolah peran sekaligus (mengajar & wali Wali Kelas, dapat diatur (toggle) oleh kelas) tanpa duplikasi akun. Admin Sekolah.

### 4.5 Super Admin SIMAS Login & Pembuatan Akun Sekolah

ID Deskripsi Requirement Aktor Prioritas Kriteria Penerimaan

FR-73 Super Admin SIMAS login menggunakan Super Admin Must Login gagal menampilkan pesan error username dan password pada halaman SIMAS umum & mengembalikan ke halaman login khusus super admin. login.

FR-74 Super Admin SIMAS dapat Super Admin Must Sekolah yang didaftarkan langsung membuat/mendaftarkan akun sekolah SIMAS oleh Super Admin SIMAS tetap secara langsung (selain jalur pengajuan melalui verifikasi NPSN. mandiri oleh sekolah) dengan memasukkan data sekolah yang akan didaftarkan.

5. Spesifikasi Field dan Format Data

Tabel berikut merinci format, jumlah digit dan karakter, dan tipe data untuk setiap field identitas yang digunakan pada proses registrasi dan login semua role. Field yang belum ditentukan standarnya secara eksplisit pada flow sumber ditandai dengan catatan asumsi atau pertanyaan terbuka.

### 5.1 Registrasi Akun Sekolah Data Pengajuan dan Legalitas Sekolah

Contoh Nilai Field Digunakan Wajib/ Jumlah Tipe data Format dan Validasi

Pada Opsional Digit dan karakter

No Registrasi Wajib 10-13 Numerik Format Indonesia, diawali 081234567890 atau WhatsApp Sekolah Digit 08xx atau +62, divalidasi +6281234567890 dan dicek aktif via WA checker

Kata Sandi Registrasi Wajib 8-16 Varchar Kombinasi huruf besar, Sdsimas@2026 Sekolah karakter huruf kecil, angka, dan simbol

Nomor Registrasi Wajib 8 Digit Numerik Hanya angka (0-9), harus 40123456 NPSN Sekolah unik, dicek terhadap sekolah yang sudah terdaftar sebelum pengajuan diterima

Nama Registrasi Wajib Maks. Varchar Bebas huruf, angka, dan SD SIMAS 01 Sekolah Sekolah 255 spasi. Tidak boleh kosong karakter

Jenjang Registrasi Wajib - Enum Salah satu dari SD, SMP, SD Sekolah Sekolah SMA

Email Registrasi Wajib Maks. Varchar Harus mengikuti format Admin@sdsimas.sch.id Sekolah Sekolah, 255 email standar: Login karakter [teks]@[domain].[ekstensi Admin ]

Titik Registrasi Wajib - Desimal Format longitude dan -6.245102 dan 107.006867 koordinat Sekolah latitude

Alamat Registrasi Wajib Maks. Varchar Bebas huruf, angka, dan Jln. Dewi Sartika No 11. lengkap Sekolah 225 spasi. Tidak boleh kosong Margahayu. Bekasi Timur. sekolah karakter Kota Bekasi. 17113

Jumlah Registrasi Wajib 1-6 Digit Numerik Angka bulat 350 Siswa Sekolah

Jumlah Registrasi Wajib 1-6 Digit Numerik Angka bulat 50 Tenaga Sekolah Pendidik

Foto Registrasi Wajib Maks. File Format JPG dan PNG. Gedung_sekolah.jpg Gedung Sekolah Ukuran 3 (gambar) Ukuran maksimal file 3 Sekolah MB MB

Foto Logo Registrasi Wajib Maks. File Format JPG dan PNG. Logo_sdsukamaju.jpg Sekolah Sekolah Ukuran 3 (gambar) Ukuran maks 3 MB. MB

Contoh Nilai Field Digunakan Wajib/ Jumlah Tipe data Format dan Validasi

Pada Opsional Digit dan karakter

No Registrasi Wajib 10-13 Numerik Format Indonesia, diawali 081234567890 atau WhatsApp Sekolah Digit 08xx atau +62, divalidasi +6281234567890 dan dicek aktif via WA checker

Kata Sandi Registrasi Wajib 8-16 Varchar Kombinasi huruf besar, Sdsimas@2026 Sekolah karakter huruf kecil, angka, dan simbol

Akta Dokumen Wajib Maks. File Format PDF Akta_yayasan.pdf Pendirian legalitas Ukuran 3 (dokumen Yayasan MB )

NIB Dokumen Wajib Maks. File 13 Digit sesuai standar NIB.pdf (Nomor Legalitas Ukuran 3 (dokumen NIB nasional. Dan Induk MB (13 ) diunggah sebagai file Berusaha) Digit) dokumen

SK Dokumen Wajib Maks. File Format PDF Sk_pendirian.pdf Pendirian Legalitas Ukuran 3 (dokumen Sekolah MB )

Surat izin Dokumen Wajib Maks. File Format PDF Izin_operasional.pdf operasional Legalitas Ukuran 3 (dokumen MB )

Metode Pembayaran Wajib Enum Salah satu dari manual Manual Payment Sekolah (transfer) dan AllPayGo (payment gateway)

Status Verifikasi Sistem Enum Salah satu dari Menunggu, Diverifikasi verifikasi Sekolah generate Diverifikasi, dan pengajuan Dikembalikan

Status Pembayaran Sistem Enum Salah satu dari Menunggu, Berhasil Payment Sekolah generate Berhasil, dan Gagal

### 5.2 Login Admin Sekolah

Contoh Nilai Field Digunakan Wajib/ Jumlah Tipe data Format dan Validasi

Pada Opsional Digit dan karakter

Email Login Wajib Maks. Varchar Harus mengikuti format Admin@sdsimas.sch.id Login Admin 255 email standar: Sekolah karakter [teks]@[domain].[ekstensi ]

Kata Sandi Login Wajib 8-16 Varchar Kombinasi huruf besar, Sdsimas@2026 Admin karakter huruf kecil, angka, dan Sekolah simbol

### 5.3 Register Orang Tua dan Wali

Contoh Nilai

Field Digunakan Wajib/ Jumlah Digit Tipe data Format dan Pada Opsional dan karakter Validasi

Nama Lengkap Registrasi Wajib Maks. 255 Varchar Bebas huruf dan Arya MAulana Orang tua Manual karakter spasi, tanpa angka

Email Orang Registrasi Wajib Maks. 255 Varchar Format email Arya@gmail.com tua Manual karakter standar.

Nomor Registrasi Wajib 10-13 Digit Numerik Format Indonesia, +62 88791986512 WhatsApp manual, diawali 08xxx Login, SSO atau +62. Divalidasi format, dan di cek aktif via WA checker

Kata Sandi Registrasi Wajib 8-16 karakter Varchar Wajib kombinasi Arya@bekasi12 Manual huruf besar, huruf kecil, angka, dan symbol

Kode OTP Verifikasi Wajib 6 Digit angka Alphanumer Berlaku 3 menit, 5AB 955 Registrasi (saat dan huruf ic sekali pakai, verifikasi dikirim melalui ) email.

Data Google Register via Wajib - - Diambil otomatis Google token OAuth Google (jalur dari akun Google, OAuth) berisi google token

OCR KTP Upload Data Wajib Maks. Ukuran 3 File Format JPG dan KTP_arya.jpg KTP MB (gambar) PNG. Ukuran maks 3 MB.

Hasil OCR Upload Data Sistem Numerik Diekstraksi (3510243006730004, KTP KTP generate dan Varchar otomatis dari foto Arya Maulana, 30 Juni KTP. Dengan 1973, Banyuwangi, field (NIK, Nama Laki-laki, Belum lengkap, Tanggal Kawin, WNI, Dusun lahir, Tempat Krajan, 001/002, Jawa lahir, Jenis Timur, Banyuwangi, kelamin, Status Licin, Kluncing, perkawinan, 68454). Kewarganegaraan , Alamat, RT/RW, Provinsi, Kota/Kabupaten, Kecamatan, Kelurahan, Kode pos).

Verifikasi Upload Data Wajib Maks. Ukuran 3 File Foto selfie KYC_arya.jpg Wajah (KYC) KYC MB (gambar) real-time (liveness), dicocokkan dengan foto KTP.

Contoh Nilai

Field Digunakan Wajib/ Jumlah Digit Tipe data Format dan Pada Opsional dan karakter Validasi

Sekolah Anak Pemilihan Wajib - Varchar Dipilih dari daftar SD SIMAS 01 Sekolah sekolah yang sudah aktif di SIMAS

NIK Anak Input Data Wajib 16 Digit Numerik Sesuai standar 32010112345670001 Anak NIK nasional (Dukcapil)

NISN Anak Input Data Wajib 10 Digit Numerik Sesuai 0087654321 Anak

Nama Anak Input Data Wajib Maks. 255 Varchar Bebas huruf dan Muhammad Rayhan Anak karakter spasi Pratama

Tempat Lahir Input Data Wajib Maks. 255 Varchar Bebas huruf dan Banyuwangi Anak karakter spasi

Tanggal Lahir Input Data Wajib Format Date Dipilih melalui 14-05-2012 Anak Anak DD-MM-YYYY date picker, bukan input manual

Jenis Kelamin Input Data Wajib - Varchar Dipilih melalui Laki-laki atau Anak gender picker Perempuan

Agama Input Data Wajib - Varchar Dipilih melalui Islam, Kristen Anak region picker Protestan, Katolik, Hindu, Buddha, Konghucu Kewarganegara Input data Wajib - Varchar Dipilih melalui WNI dan WNA an Anak citizenship picker

Alamat Input Data Wajib Maks. 255 Varchar Bebas huruf, Jalan Raya Situbondo Lengkap Anak karakter angka, symbol No.186, Seligiri, Desa dan spasi. Ketapang, Kecamatan Kalipuro, Kabupaten Banyuwangi, Jawa Timur, 68455. Unggah Kartu Input Data Wajib Maks. Ukuran 3 File Format PDF Kk_keluarga_rayhan.pd Keluarga Anak MB (dokumen) f

Status Verifikasi Sistem - Enum Salah satu dari Menunggu, Verifikasi Verifikasi Data Admin generate Menunggu, Berhasil, Verifikasi Anak Sekolah Verifikasi Gagal berhasil, Verifikasi gagal

### 5.4 Login Orang Tua dan Wali

Contoh Nilai Field Digunakan Wajib/ Jumlah Tipe data Format dan Validasi

Pada Opsional Digit dan karakter

Email Login Orang Wajib Maks. Varchar Format email standar. [teks]@[domain].[ekstensi tua 255 karakter

Contoh Nilai Field Digunakan Wajib/ Jumlah Tipe data Format dan Validasi

Pada Opsional Digit dan karakter

No. Login Orang Wajib 10-13 Numerik Format Indonesia, diawali 081234567890 atau WhatsApp tua Digit 08xx atau +62, divalidasi +6281234567890 dan dicek aktif via WA checker

Kata Sandi Login orang Wajib 8-16 Varchar Sama dengan kata sandi Arya@bekasi12 tua karakter yang dibuat saat registrasi. Wajib kombinasi huruf besar, huruf kecil, angka, dan simbol

### 5.5 Register Guru dan Wali Kelas oleh Admin Sekolah

Contoh Nilai Field Digunakan Wajib/ Jumlah Digit Tipe Format dan Validasi

Pada Opsional dan karakter data

Nama Lengkap Register Wajib Maks. 255 Varchar Sama dengan email Arya@gmail.com Guru Guru oleh karakter yang didaftarkan Admin pada saat registrasi Sekolah

NIP atau NUPTK Register Wajib 18 Digit (NIP) Numerik Format NIP (8 digit NIP(19850315 201001 Guru oleh dan 16 Digit TTL, 6 digit TMT 1 003) Admin (NUPTK) CPNS, 1 digit jenis Sekolah kelamin, 3 digit NUPTK(4536 761 2 nomor urut). Format 00045612) NUPTK (4 digit kode unik, 3 digit kode wilayah, 1 digit jenis kelamin, 8 digit nomor urut)

Role Picker Register Wajib - Boolean Pemilihan peran Guru atau Wali Kelas Guru oleh sebagai Guru atau Admin Wali Kelas Sekolah

Jenis Kelamin Register Wajib - Varchar Pemilihan jenis Laki-laki atau Guru oleh kelamin Laki-laki Perempuan Admin atau Perempuan Sekolah

Tempat Lahir Register Wajib Maks. 255 Varchar Bebas huruf dan Jakarta Barat Guru oleh karakter spasi Admin Sekolah

Tanggal Lahir Register Wajib Format Date Dipilih melalui date 24-04-1996 Guru oleh DD-MM-YYYY picker, bukan input Admin manual Sekolah

Agama Register Wajib - Varchar Dipilih melalui Islam, Kristen Guru oleh region picker Protestan, Katolik,

Contoh Nilai Field Digunakan Wajib/ Jumlah Digit Tipe Format dan Validasi

Pada Opsional dan karakter data

Admin Hindu, Buddha, Sekolah Konghucu

Alamat Register Wajib Maks. 255 Varchar Bebas huruf, angka, Jl. Raya Pos Guru oleh karakter symbol dan spasi. Pengumben No.21, Admin RT.10/RW.3, Sekolah Srengseng, Kec. Kembangan, Kota Jakarta Barat, Daerah Khusus Ibukota Jakarta 11630 No Telepon Register Wajib 10-13 Digit Numerik Format Indonesia, +62 88124986512 Guru oleh diawali 08xxx atau Admin +62. Divalidasi Sekolah format, dan di cek aktif via WA checker

Status Register Wajib - Varchar Bentuk fitur Honorer atau PNS Kepegawaian Guru oleh Dropdown dengan Admin pemilihan status Sekolah honorer atau PNS

Jabatan Register Wajib - Varchar Bentuk fitur Guru, Wali kelas, Staff Guru oleh Dropdown dengan TU, dan Kepala Admin pemilihan jabatan Sekolah. Sekolah sebagai Guru, Wali kelas, Staff TU, dan Kepala Sekolah.

Mata Pelajaran Register Wajib - Varchar Penginputan mata Jadwal mata Pelajaran Guru oleh pelajaran yang yang diampu Admin diampu (bisa lebih Sekolah dari 1 mata Pelajaran)

Kelas Perwalian Register Wajib - Varchar Penginputan kelas A,B,C atau 1A, dan (Wali Kelas) Guru oleh perwalian karakter Admin Sekolah

Guru Pengampu Register Wajib - Varchar Penginputan kelas Jadwal kelas yang Guru oleh yang diampu (bisa diampu Admin lebih dari 1 kelas) Sekolah

Kewarganegaraan Register Wajib - Varchar Pemilihan WNI atau WNA Guru oleh kewarganegaraan Admin guru Sekolah

Foto Profile Register Wajib Maks. Ukuran 3 File Format JPG dan foto_guru.jpg Guru oleh MB (gambar PNG. Ukuran Admin ) maksimal file 3 MB Sekolah

Status Guru Register Wajib - Varchar Penentuan status guru Aktif dan Tidak aktif Guru oleh aktif dan tidak aktif Admin (cuti) Sekolah

### 5.6 Login Guru dan Wali Kelas

Contoh Nilai Field Digunakan Wajib/ Jumlah Tipe data Format dan Validasi

Pada Opsional Digit dan karakter

NIP atau Login Guru Wajib 18 Digit Numerik Format NIP (8 digit TTL, NIP(19850315 201001 1 NUPTK (NIP) dan 6 digit TMT CPNS, 1 digit 003) 16 Digit jenis kelamin, 3 digit (NUPTK) nomor urut). Format NUPTK(4536 761 2 NUPTK (4 digit kode 00045612) unik, 3 digit kode wilayah, 1 digit jenis kelamin, 8 digit nomor urut)

Kata Sandi Login Guru Wajib 8-16 Varchar Sama dengan kata sandi Arya@bekasi12 karakter yang dibuat saat registrasi. Wajib kombinasi huruf besar, huruf kecil, angka, dan simbol

### 5.7 Login Super Admin SIMAS

Contoh Nilai Field Digunakan Wajib/ Jumlah Tipe data Format dan Validasi

Pada Opsional Digit dan karakter

Email Login Super Wajib Maks. Varchar Format email standar. [teks]@[domain].[ekstensi Admin 255 ] karakter

Kata Sandi Login Super Wajib 8-16 Varchar Sama dengan kata sandi Simas@bekasi30 Admin karakter yang dibuat saat registrasi. Wajib kombinasi huruf besar, huruf kecil, angka, dan simbol

6. Pertanyaan Terbuka Terkait Registrasi & Login
1. Kenapa pengajuan sekolah memerlukan dua jenis verifikasi (online vs offline) — apa kriteria pemilihannya, dan siapa yang menentukan?
2. Dokumen legalitas sekolah sudah ditentukan (Akta Pendirian Yayasan, NIB, SK Pendirian Sekolah, Surat Izin Operasional) — masih perlu konfirmasi final ke narahubung terkait (“Pak Heri”) apakah daftar ini sudah lengkap.
3. Skema konfirmasi pembayaran sekolah: apakah berbasis langganan otomatis (recurring) atau transfer manual per periode?
4. Skema langganan (subscription) SIMAS dilakukan secara bulanan atau tahunan? Bagaimana mekanismenya bila sekolah berhenti berlangganan di tengah periode aktif?
5. Apakah validasi keaktifan nomor WhatsApp via WA-checker berbayar (~USD 1/10.000 request) wajib diaktifkan sejak MVP, mengingat ada implikasi biaya operasional?
6. Jika user login/register via SSO (Google), apa fungsi input nomor telepon yang tetap diminta jika tidak langsung meloloskan user masuk ke aplikasi?
7. Apakah kode OTP registrasi (3 menit) menggunakan mekanisme yang sama dengan kode verifikasi lupa password, atau terpisah?
8. Bagaimana kebijakan retensi data anak yang sudah sempat disubmit apabila akun orang tua terhapus otomatis (30 hari) sebelum verifikasi selesai — apakah data tersebut ikut terhapus atau tetap tersimpan untuk pengajuan ulang?
