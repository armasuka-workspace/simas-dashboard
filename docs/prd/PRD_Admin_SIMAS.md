**EKSTRAK DARI PRD SIMAS \- SISTEM MANAJEMEN SISWA**

**Modul Admin SIMAS**

Login, Dashboard, Generate Tautan Registrasi & Verifikasi Sekolah

Dokumen ini merupakan ekstrak fokus dari PRD SIMAS untuk modul Admin SIMAS setelah pengguna internal masuk ke sistem. Ruang lingkup dokumen mengikuti UI yang diberikan, yaitu halaman login Admin SIMAS, Beranda/Dashboard analitik, navigasi sidebar, Manajemen Sekolah untuk membuat tautan registrasi, tracking proses pendaftaran, serta detail verifikasi akun sekolah. Menu Pengguna Aktif, Log Aktivitas, dan Akun terlihat pada navigasi, namun detail halaman turunannya belum tersedia pada referensi UI, karena itu dokumen hanya mendefinisikan kebutuhan navigasi untuk menu tersebut dan menandai detailnya sebagai pertanyaan terbuka. Nilai angka, nama sekolah, token, NPSN, koordinat, dan contoh data pada mockup diperlakukan sebagai data contoh, bukan nilai tetap di production.

# **1\. Aktor Terkait**

| Aktor | Deskripsi Singkat |
| ----- | ----- |
| **Admin SIMAS / Super Admin SIMAS** | Pengguna internal SIMAS yang login ke portal administrasi pusat untuk memantau statistik platform, membuat tautan registrasi sekolah, memonitor proses pendaftaran, memeriksa dokumen, dan mengambil keputusan verifikasi akun sekolah. |
| **Sekolah (calon pengguna)** | Pihak sekolah yang menerima tautan registrasi, mengisi data pendaftaran, mengunggah dokumen pendukung/legalitas, dan menunggu keputusan verifikasi Admin SIMAS. |
| **Admin Sekolah** | Akun tingkat sekolah yang memperoleh akses setelah rangkaian pendaftaran, verifikasi, dan aktivasi sekolah dinyatakan selesai sesuai kebijakan SIMAS. |
| **Sistem SIMAS** | Sistem yang melakukan autentikasi, agregasi data dashboard, pembuatan token/tautan, pencatatan progress, penyimpanan status, dan penyajian data verifikasi kepada Admin SIMAS. |
| **Layanan/Integrasi Data Sekolah** | Sumber atau mekanisme sinkronisasi data sekolah yang pada UI disebut sebagai Sinkronisasi Dapodik. Detail integrasi teknis belum didefinisikan pada referensi UI. |

# **2\. Definisi & Istilah Terkait**

| Istilah | Definisi |
| ----- | ----- |
| **Admin SIMAS** | Portal dan role internal pusat untuk mengelola operasional platform SIMAS lintas sekolah. Pada PRD sebelumnya role yang sepadan disebut Super Admin SIMAS; konsistensi nama role perlu dikunci. |
| **NPSN** | Nomor Pokok Sekolah Nasional yang tampil sebagai identitas unik sekolah pada proses tracking dan detail pendaftaran. |
| **Tautan Registrasi** | URL yang dibuat Admin SIMAS untuk mengarahkan sekolah ke alur pendaftaran akun sekolah. |
| **Token** | Kode unik yang melekat pada tautan registrasi. UI menampilkan token sebagai bagian dari hasil pembuatan tautan. |
| **Single-use URL** | Tautan registrasi yang dirancang untuk digunakan satu kali. Titik kapan tautan dianggap telah digunakan perlu dikunci pada business rule. |
| **Masa Berlaku** | Periode aktif tautan registrasi. UI menetapkan standar 7 hari. |
| **Tracking & Verifikasi Akun Sekolah** | Daftar sekolah beserta tahapan terakhir, progress, status verifikasi, dan aksi untuk membuka detail proses pendaftaran. |
| **Tahapan Pendaftaran** | Urutan proses pendaftaran sekolah yang divisualisasikan melalui progress/stepper. UI menampilkan Identitas Sekolah, Dokumen Legalitas, Verifikasi, tahap ke-4 yang masih berbeda label antar mockup, dan Aktivasi. |
| **Status Verifikasi Sekolah** | Status agregat proses verifikasi sekolah, termasuk Terverifikasi, Menunggu, Ditolak, Diproses, dan Belum Mulai sesuai konteks UI. Definisi transisi tiap status perlu dikunci. |
| **Status Akun Pengguna** | Status operasional akun pada dashboard: Aktif, Tidak Aktif, dan Diblokir. |
| **SIOP** | Label dokumen pada UI untuk surat izin operasional sekolah. Penamaan final perlu disejajarkan dengan master PRD. |
| **SLA Verifikasi** | Target waktu pemeriksaan pengajuan. UI detail menampilkan estimasi 1-3 hari kerja. |

# **3\. Alur Proses Modul Admin SIMAS**

## **3.1 Beranda / Dashboard Admin SIMAS**

**A. Ringkasan KPI Platform**

1. Setelah login berhasil, sistem menampilkan kartu ringkasan pada bagian atas Dashboard.

2. Kartu ringkasan memuat: Total Semua Pengguna, Total Sekolah, Total Guru, dan Total Orang Tua/Wali.

3. Setiap nilai KPI bersifat dinamis dan berasal dari data production, angka yang terlihat pada mockup hanya contoh tampilan.

4. Kartu KPI menampilkan label unit yang sesuai, misalnya "Akun" untuk pengguna atau sekolah yang direpresentasikan sebagai akun. Definisi metrik harus konsisten dengan perhitungan backend.

**B. Persebaran Pengguna Sekolah**

1. Sistem menampilkan peta persebaran sekolah atau pengguna sekolah pada wilayah Indonesia.

2. Admin dapat mencari sekolah melalui field "Cari sekolah".

3. Sistem menampilkan marker atau pin untuk sekolah yang memiliki koordinat valid.

4. Saat marker dipilih, sistem menampilkan ringkasan sekolah sekurang-kurangnya berupa nama sekolah, provinsi/wilayah, dan koordinat.

5. Peta menyediakan kontrol navigasi dasar seperti zoom in, zoom out, dan kontrol peta yang tersedia pada UI.

6. Jika sekolah tidak memiliki koordinat valid, sistem tidak boleh menempatkan marker pada koordinat default yang dapat menyesatkan, data tersebut harus ditandai untuk perbaikan.

**C. Analitik Total Pengguna**

1. Sistem menampilkan bagian "Total Pengguna" yang berisi kartu metrik dan grafik tren.

2. Kartu metrik pada bagian ini memuat sekurang-kurangnya Total Pengguna, Total Sekolah, Total Guru, Total Orang Tua atau Wali, dan Total Siswa.

3. Admin dapat mengubah periode analitik melalui pilihan Harian, Mingguan, Bulanan, Kuartal, dan Tahunan.

4. Admin dapat memilih tahun melalui dropdown tahun. UI menampilkan contoh tahun 2026

5. Grafik tren menampilkan seri kategori sekolah, guru, siswa, dan orang tua, serta garis Total Pengguna sesuai periode terpilih.

6. Saat filter periode atau tahun berubah, seluruh nilai dan seri pada bagian Total Pengguna harus diperbarui secara konsisten.

**D. Status Verifikasi Sekolah dan Status Akun Pengguna**

1. Sistem menampilkan donut chart "Status Verifikasi Sekolah" dengan kategori sekurang-kurangnya Terverifikasi, Menunggu, dan Ditolak.

2. Sistem menampilkan donut chart "Status Akun Pengguna" dengan kategori sekurang-kurangnya Aktif, Tidak Aktif, dan Diblokir.

3. Total pada chart harus konsisten dengan dataset yang menjadi scope masing-masing chart.

4. Legend dan nilai chart harus tetap terbaca ketika sidebar dalam kondisi terbuka maupun tertutup.

**E. Sidebar Terbuka atau Tertutup**

1. Admin dapat membuka atau menutup atau collapse sidebar melalui kontrol yang tersedia.

2. Saat sidebar ditutup, ikon menu tetap tersedia dan area konten Dashboard melebar tanpa kehilangan fungsi.

3. Status menu aktif harus tetap terlihat pada kedua kondisi sidebar.

## **3.3 Manajemen Sekolah \- Generate Tautan Registrasi**

**A. Akses Menu dan Ringkasan**

1. Admin membuka menu Manajemen Sekolah pada sidebar dan memilih submenu "Buat Tautan".

2. Sistem menampilkan halaman "Generate Tautan Registrasi Sekolah".

3. Sistem menampilkan metrik ringkas sekurang-kurangnya jumlah "Tautan Aktif" dan "Telah Terdaftar".

4. Nilai pada kedua metrik dihitung dari data sistem dan tidak menggunakan angka contoh pada mockup sebagai nilai tetap.

**B. Membuat Tautan Registrasi Baru**

1. Admin menekan tombol "Generate Tautan Registrasi"

2. Sistem membuat token unik dan tautan registrasi baru.

3. UI menyatakan tautan menggunakan token unik, bersifat single-use, dan memiliki masa aktif standar 7 hari.

4. Setelah berhasil dibuat, sistem menampilkan bagian "Hasil Tautan Siap Kirim" yang berisi token, URL, penanda "Single-use URL", dan masa berlaku.

5. Admin dapat menekan "Salin Link" untuk menyalin URL ke clipboard.

6. Admin dapat menekan "Kirim Link" untuk menjalankan mekanisme pengiriman tautan. Kanal pengiriman belum didefinisikan pada UI dan harus dikunci sebelum implementasi.

7. Tautan yang kedaluwarsa, dibatalkan, atau telah dianggap digunakan tidak boleh dapat memulai registrasi baru.

**C. Tracking & Verifikasi Akun Sekolah**

1. Pada halaman yang sama, sistem menampilkan tabel "Tracking & Verifikasi Akun Sekolah".

2. Admin dapat mencari data berdasarkan nama sekolah atau NPSN melalui search field.

3. Admin dapat memfilter daftar berdasarkan status melalui kontrol filter "Status".

4. Tabel sekurang-kurangnya memuat kolom Nama Sekolah, NPSN, Tahapan Terakhir, Progress, Status Verifikasi, dan Aksi.

5. Progress menampilkan jumlah tahap yang telah dilewati dibanding total tahap serta indikator progress visual.

6. Status yang terlihat pada mockup mencakup Menunggu, Terverifikasi, Diproses, dan Belum Mulai.

7. Kolom Aksi menyediakan tombol detail atau view untuk membuka detail proses pendaftaran sekolah.

8. Tabel mendukung pagination. UI menampilkan contoh "Menampilkan 1-5 dari 10 sekolah" dan kontrol halaman sebelumnya/berikutnya.

## **3.4 Detail Proses Pendaftaran & Verifikasi Sekolah**

**A. Header dan Ringkasan Pengajuan**

1. Admin membuka detail sekolah dari kolom Aksi pada tabel tracking.

2. Sistem menampilkan identitas sekolah pada header, sekurang-kurangnya nama sekolah, NPSN, kota atau provinsi atau wilayah, status proses, dan informasi pembaruan terakhir.

3. Sistem menampilkan kartu ringkasan yang memuat Tahap Saat Ini, Progress Pendaftaran, dan Tanggal Pengajuan.

4. Tahap Saat Ini menampilkan label proses aktif dan deskripsi singkat, misalnya "Sinkronisasi Dapodik \- Data sedang diperiksa sistem".

5. Tanggal Pengajuan menampilkan tanggal/waktu pengajuan dan dapat menyertakan sumber pengajuan, misalnya melalui tautan registrasi.

**B. Tab Detail**

1. Pada detail sekolah, UI referensi menampilkan tab Progres, Dokumen, Informasi Sekolah, dan Riwayat.

2. Tab Progres menjadi konteks utama untuk menampilkan tahapan pendaftaran, detail tahap aktif, dokumen, dan keputusan verifikasi.

3. Detail isi tab Dokumen, Informasi Sekolah, dan Riwayat harus menggunakan data yang sama dengan record pendaftaran sekolah dan tidak boleh menghasilkan versi data yang berbeda.

**C. Tahapan Pendaftaran**

1. Sistem menampilkan progress stepper pendaftaran sekolah.

2. UI menunjukkan lima posisi tahap: Identitas Sekolah, Dokumen Legalitas, Verifikasi, tahap ke-4, dan Aktivasi/Aktivasi Akun.

3. Terdapat perbedaan label tahap ke-4 pada mockup: satu versi menggunakan "Konfirmasi", versi lain menggunakan "Pembayaran". Implementasi harus menggunakan satu nomenklatur final setelah keputusan Product/BA.

4. Tahap selesai ditampilkan berbeda secara visual dari tahap aktif dan tahap yang belum dimulai.

5. Sistem menampilkan jumlah tahap selesai, misalnya "3 dari 5 tahap selesai", berdasarkan status backend, bukan hasil perhitungan frontend yang terpisah.

**D. Detail Tahap Saat Ini dan SLA**

1. Saat berada pada tahap Verifikasi, sistem menampilkan status "Menunggu Verifikasi" atau status verifikasi aktual.

2. Sistem menampilkan informasi bahwa data dan dokumen sedang diperiksa oleh tim verifikasi.

3. UI menampilkan estimasi waktu verifikasi 1-3 hari kerja. Nilai SLA final harus dikelola sebagai aturan bisnis/configuration agar dapat diubah tanpa perubahan layout.

**E. Kelengkapan Berkas**

1. Sistem menampilkan daftar dokumen yang diunggah sekolah pada bagian "Kelengkapan Berkas".

2. Memuat Akta Sekolah, NIB, SK Pendirian Sekolah, dan Surat Izin Operasional.

3. Setiap dokumen menampilkan nama dokumen dan informasi file seperti ukuran file; format file dapat ditampilkan bila tersedia.

4. Admin dapat memilih tombol "Lihat dokumen" untuk membuka preview dokumen tanpa mengubah status verifikasi secara otomatis.

5. Kontrol "Lihat semua" dapat digunakan apabila jumlah dokumen melebihi daftar ringkas yang ditampilkan.

**F. Keputusan Verifikasi Akun**

1. Setelah pemeriksaan data dan seluruh berkas, Admin memilih keputusan verifikasi.

2. UI menyediakan dua opsi keputusan: "Terima Akun" dan "Tolak Akun".

3. UI menyediakan field "Catatan Keputusan" yang ditandai opsional pada mockup.

4. Admin menekan tombol "Terima Akun" untuk menyimpan keputusan diterima, atau "Tolak Akun" untuk menyimpan keputusan ditolak.

5. Sistem harus menampilkan konfirmasi sebelum keputusan final disimpan karena aksi mengubah status proses sekolah.

6. Setelah keputusan tersimpan, sistem mencatat siapa Admin yang memutuskan, waktu keputusan, status sebelumnya, status baru, dan catatan keputusan untuk kebutuhan audit.

7. Jika diterima, record melanjutkan ke tahap berikutnya sesuai flow final (misalnya Pembayaran/Konfirmasi sebelum Aktivasi). Jika ditolak, sekolah harus dapat mengetahui status dan arahan perbaikan sesuai kebijakan yang ditetapkan.

## 

## 

## **3.5 Navigasi Menu Lain yang Terlihat pada UI**

1. Menu "Pengguna Aktif" harus dapat dibuka dari sidebar, namun detail layar dan requirement turunannya belum tersedia pada UI sumber dokumen ini.

2. Menu "Log Aktivitas" harus dapat dibuka dari sidebar, namun struktur event, filter, retensi, dan detail audit belum tersedia pada UI sumber dokumen ini.

3. Menu "Akun" harus dapat dibuka dari sidebar, namun detail profil, perubahan kata sandi, dan pengaturan Admin belum tersedia pada UI sumber dokumen ini.

4. Menu "Keluar" mengakhiri sesi Admin SIMAS dan mengembalikan pengguna ke halaman login.

# **4\. Functional Requirements**

## **4.1 Login & Navigasi Admin SIMAS**

| ID | Deskripsi Requirement | Aktor | Prioritas | Kriteria Penerimaan |
| :---: | ----- | ----- | :---: | ----- |
| FR-75 | Admin SIMAS login menggunakan Email dan Kata Sandi pada halaman login khusus Admin SIMAS. | Admin SIMAS | Must | Kredensial valid mengarahkan Admin ke Beranda; kredensial tidak valid menampilkan error umum dan sesi tidak dibuat. |
| FR-76 | Tombol Masuk hanya dapat digunakan setelah field wajib memenuhi validasi dasar. | Sistem | Must | Email wajib berformat valid dan Kata Sandi tidak boleh kosong sebelum submit dapat dijalankan. |
| FR-77 | Halaman login menyediakan opsi "Ingat Saya". | Admin SIMAS | Should | Jika dipilih, persistensi sesi mengikuti kebijakan keamanan dan masa sesi yang ditetapkan. |
| FR-78 | Halaman login menyediakan navigasi "Lupa kata sandi?". | Admin SIMAS | Must | Klik membuka flow pemulihan kata sandi; detail flow mengikuti requirement terpisah. |
| FR-79 | Setelah login, sistem menampilkan sidebar Beranda, Manajemen Sekolah, Pengguna Aktif, Log Aktivitas, Akun, dan Keluar. | Sistem | Must | Menu aktif dapat dikenali; Keluar menghapus sesi dan kembali ke login. |
| FR-80 | Sidebar dapat dibuka dan ditutup/collapse. | Admin SIMAS | Should | Konten tetap usable pada kedua state dan menu aktif tidak hilang. |

## 

## **4.2 Beranda / Dashboard**

| ID | Deskripsi Requirement | Aktor | Prioritas | Kriteria Penerimaan |
| :---: | ----- | ----- | :---: | ----- |
| FR-81 | Dashboard menampilkan KPI Total Semua Pengguna, Total Sekolah, Total Guru, dan Total Orang Tua/Wali. | Sistem | Must | Nilai diambil dinamis dari backend dan tidak hard-coded dari mockup. |
| FR-82 | Dashboard menampilkan peta Persebaran Pengguna Sekolah. | Sistem | Must | Sekolah dengan koordinat valid tampil sebagai marker pada peta. |
| FR-83 | Admin dapat mencari sekolah melalui field pencarian pada peta. | Admin SIMAS | Must | Hasil pencarian memfokuskan/menampilkan sekolah yang sesuai; kondisi tidak ditemukan ditangani dengan empty state. |
| FR-84 | Pemilihan marker sekolah menampilkan ringkasan nama sekolah, wilayah/provinsi, dan koordinat. | Sistem | Must | Popup mengambil data dari record sekolah yang sama dengan marker terpilih. |
| FR-85 | Bagian Total Pengguna menampilkan Total Pengguna, Total Sekolah, Total Guru, Total Orang Tua/Wali, dan Total Siswa/Murid. | Sistem | Must | Kelima metrik menggunakan scope dan periode yang konsisten dengan filter aktif. |
| FR-86 | Admin dapat memilih filter Harian, Mingguan, Bulanan, Kuartal, dan Tahunan serta memilih tahun. | Admin SIMAS | Must | Perubahan filter me-refresh metrik dan grafik dengan periode yang sama. |
| FR-87 | Grafik Total Pengguna menampilkan seri sekolah, guru, siswa, orang tua, dan garis Total Pengguna. | Sistem | Must | Legend sesuai seri; data grafik konsisten dengan agregasi backend. |
| FR-88 | Dashboard menampilkan Status Verifikasi Sekolah dalam donut chart. | Sistem | Must | Kategori minimal Terverifikasi, Menunggu, dan Ditolak dengan total yang dapat direkonsiliasi. |
| FR-89 | Dashboard menampilkan Status Akun Pengguna dalam donut chart. | Sistem | Must | Kategori minimal Aktif, Tidak Aktif, dan Diblokir dengan total yang dapat direkonsiliasi. |
| FR-90 | Dashboard tetap responsif terhadap state sidebar terbuka dan tertutup. | Sistem | Should | Tidak ada chart, kartu, atau peta yang terpotong/overlap pada resolusi target. |

## **4.3 Generate Tautan Registrasi Sekolah**

| ID | Deskripsi Requirement | Aktor | Prioritas | Kriteria Penerimaan |
| :---: | ----- | ----- | :---: | ----- |
| FR-91 | Admin dapat membuka Manajemen Sekolah \> Buat Tautan. | Admin SIMAS | Must | Halaman Generate Tautan Registrasi Sekolah tampil dan submenu aktif terindikasi. |
| FR-92 | Halaman menampilkan metrik Tautan Aktif dan Telah Terdaftar. | Sistem | Must | Nilai dihitung dari status tautan/pendaftaran aktual. |
| FR-93 | Admin dapat membuat tautan melalui tombol Generate Tautan Registrasi. | Admin SIMAS | Must | Sistem menghasilkan token unik dan URL registrasi baru tanpa duplikasi token aktif. |
| FR-94 | Tautan registrasi menggunakan token unik, single-use, dan masa berlaku standar 7 hari. | Sistem | Must | UI menampilkan token, URL, penanda single-use, dan tanggal/masa kedaluwarsa. |
| FR-95 | Admin dapat menyalin tautan melalui tombol Salin Link. | Admin SIMAS | Must | URL tersalin ke clipboard dan sistem memberikan feedback berhasil. |
| FR-96 | Admin dapat menjalankan aksi Kirim Link. | Admin SIMAS | Should | Aksi menggunakan kanal pengiriman yang ditetapkan Product; bila kanal belum tersedia, tombol tidak boleh memberikan status sukses palsu. |
| FR-97 | Tautan yang sudah kedaluwarsa atau telah digunakan tidak dapat dipakai untuk memulai registrasi baru. | Sistem | Must | Akses menampilkan status tautan tidak valid/kedaluwarsa dan tidak membuat record pengajuan baru. |

## 

## 

## 

## **4.4 Tracking, Detail Pendaftaran & Verifikasi Sekolah**

| ID | Deskripsi Requirement | Aktor | Prioritas | Kriteria Penerimaan |
| :---: | ----- | ----- | :---: | ----- |
| FR-98 | Sistem menampilkan tabel Tracking & Verifikasi Akun Sekolah. | Sistem | Must | Tabel memuat Nama Sekolah/NPSN, Tahapan Terakhir, Progress, Status Verifikasi, dan Aksi. |
| FR-99 | Admin dapat mencari sekolah berdasarkan nama sekolah atau NPSN. | Admin SIMAS | Must | Pencarian menampilkan record relevan tanpa mengubah data. |
| FR-100 | Admin dapat memfilter daftar berdasarkan Status. | Admin SIMAS | Must | Filter hanya menampilkan record dengan status yang dipilih dan dapat di-reset. |
| FR-101 | Tabel mendukung pagination. | Sistem | Must | UI menampilkan rentang record, total record, nomor halaman, dan kontrol prev/next. |
| FR-102 | Admin dapat membuka detail sekolah melalui aksi View. | Admin SIMAS | Must | Detail yang dibuka harus sesuai school\_id/NPSN dari baris terpilih. |
| FR-103 | Detail menampilkan identitas sekolah, status, pembaruan terakhir, tahap saat ini, progress, dan tanggal pengajuan. | Sistem | Must | Seluruh data bersumber dari record pengajuan yang sama. |
| FR-104 | Detail menyediakan tab Progres, Dokumen, Informasi Sekolah, dan Riwayat. | Sistem | Should | Perpindahan tab tidak mengubah status proses dan mempertahankan konteks sekolah yang sama. |
| FR-105 | Sistem menampilkan progress stepper pendaftaran dan membedakan tahap selesai, aktif, serta belum dimulai. | Sistem | Must | Status visual bersumber dari status backend dan jumlah tahap selesai konsisten. |
| FR-106 | Pada tahap verifikasi, sistem menampilkan status Menunggu Verifikasi dan estimasi SLA verifikasi. | Sistem | Must | UI menampilkan estimasi 1-3 hari kerja atau nilai konfigurasi final yang disepakati. |
| FR-107 | Sistem menampilkan daftar kelengkapan berkas dan aksi Lihat dokumen. | Admin SIMAS | Must | Dokumen dapat dibuka/preview; preview tidak mengubah status verifikasi otomatis. |
| FR-108 | Admin dapat memilih keputusan Terima Akun atau Tolak Akun. | Admin SIMAS | Must | Sistem meminta konfirmasi sebelum menyimpan keputusan final. |
| FR-109 | Admin dapat menulis Catatan Keputusan. | Admin SIMAS | Should | Catatan tersimpan bersama keputusan; kewajiban catatan saat penolakan menunggu keputusan Product. |
| FR-110 | Setiap keputusan verifikasi dicatat pada audit trail. | Sistem | Must | Audit minimal menyimpan admin, waktu, status lama, status baru, dan catatan keputusan. |
| FR-111 | Keputusan diterima melanjutkan sekolah ke tahap berikutnya; keputusan ditolak mengembalikan proses sesuai kebijakan revisi. | Sistem | Must | Tidak ada aktivasi final sebelum seluruh prerequisite flow final dinyatakan selesai. |

# **5\. Spesifikasi Field dan Format Data**

Tabel berikut merinci field yang terlihat atau diperlukan langsung untuk mendukung UI Admin SIMAS. Contoh nilai berasal dari mockup dan hanya digunakan sebagai ilustrasi. Field yang memerlukan keputusan bisnis tambahan ditandai melalui validasi/catatan dan dirangkum kembali pada bagian Pertanyaan Terbuka.

## **5.1 Login Admin SIMAS**

| Field | Digunakan Pada | Wajib/Opsional | Jumlah Digit/karakter | Tipe data | Format dan Validasi | Contoh Nilai |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| Email | Login | Wajib | Maks. 255 karakter | Varchar | Format email standar; trim spasi; case-insensitive untuk pencocokan identitas bila arsitektur autentikasi mendukung. | admin@simas.id |
| Kata Sandi | Login | Wajib | Sesuai policy autentikasi | Password/String | Disembunyikan pada UI; dapat ditoggle show/hide; tidak boleh dicatat pada log aplikasi. | \*\*\*\*\*\*\*\* |
| Ingat Saya | Login | Opsional | \- | Boolean | Default tidak terpilih; persistensi sesi mengikuti security policy. | false |
| Lupa Kata Sandi | Login | Aksi | \- | Navigation | Mengarahkan ke flow reset password. | \- |

## **5.2 Data Ringkasan Dashboard**

| Field | Digunakan Pada | Wajib/Opsional | Jumlah Digit/karakter | Tipe data | Format dan Validasi | Contoh Nilai |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| Total Semua Pengguna | KPI utama | Sistem generate | \- | Integer | Bilangan bulat \>= 0; formula scope harus ditetapkan. | 13,245,890 |
| Total Sekolah | KPI utama/analitik | Sistem generate | \- | Integer | Jumlah sekolah sesuai scope status yang ditetapkan. | 1,245 |
| Total Guru | KPI utama/analitik | Sistem generate | \- | Integer | Jumlah akun/profil guru sesuai definisi backend. | 3,456,120 |
| Total Orang Tua/Wali | KPI utama/analitik | Sistem generate | \- | Integer | Jumlah akun orang tua/wali sesuai definisi backend. | 5,678,340 |
| Total Siswa/Murid | Analitik pengguna | Sistem generate | \- | Integer | Jumlah profil siswa/murid sesuai definisi backend. | 8,912,560 |
| Periode | Filter analitik | Wajib saat filter | \- | Enum | Harian, Mingguan, Bulanan, Kuartal, Tahunan. | Bulanan |
| Tahun | Filter analitik | Wajib | 4 digit | Integer/Year | Tahun yang tersedia pada dataset analitik. | 2026 |

## 

## 

## 

## 

## 

## 

## **5.3 Persebaran Sekolah pada Peta**

| Field | Digunakan Pada | Wajib/Opsional | Jumlah Digit/karakter | Tipe data | Format dan Validasi | Contoh Nilai |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| Cari Sekolah | Peta | Opsional | Maks. 255 karakter | Varchar | Pencarian berdasarkan nama sekolah dan/atau identifier yang disepakati. | SD Mardi Yuana |
| Nama Sekolah | Popup marker | Sistem generate | Maks. 255 karakter | Varchar | Diambil dari master sekolah. | SD Mardi Yuana |
| Provinsi/Wilayah | Popup marker | Sistem generate | Maks. 100 karakter | Varchar | Diambil dari data alamat sekolah. | Jawa Barat |
| Latitude | Marker peta | Sistem generate | \- | Decimal | Rentang \-90 s.d. 90\. | \-6.5971 |
| Longitude | Marker peta | Sistem generate | \- | Decimal | Rentang \-180 s.d. 180\. | 106.7942 |

## **5.4 Generate Tautan Registrasi**

| Field | Digunakan Pada | Wajib/Opsional | Jumlah Digit/karakter | Tipe data | Format dan Validasi | Contoh Nilai |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| Token | Hasil Generate | Sistem generate | Sesuai implementasi | Varchar | Unik, sulit ditebak, tidak boleh duplikat pada tautan aktif. | 9X82 |
| URL Registrasi | Hasil Generate | Sistem generate | Maks. sesuai URL policy | URL | HTTPS; membawa token valid untuk flow registrasi. | https\://simas.id/reg/... |
| Single-use | Hasil Generate | Sistem generate | \- | Boolean | True sesuai UI; definisi event konsumsi token perlu dikunci. | true |
| Masa Berlaku | Hasil Generate | Sistem generate | 7 hari | Duration/DateTime | Kedaluwarsa otomatis setelah periode aktif. | 7 hari |
| Status Tautan | Tracking internal | Sistem generate | \- | Enum | Minimal Aktif, Digunakan, Kedaluwarsa; status tambahan jika diperlukan. | Aktif |
| Tautan Aktif | KPI halaman | Sistem generate | \- | Integer | Jumlah tautan yang masih valid dan belum consumed. | 142 |
| Telah Terdaftar | KPI halaman | Sistem generate | \- | Integer | Jumlah pendaftaran yang berhasil dibuat melalui tautan sesuai definisi final. | 389 |

## **5.5 Tracking & Verifikasi Akun Sekolah**

| Field | Digunakan Pada | Wajib/Opsional | Jumlah Digit/karakter | Tipe data | Format dan Validasi | Contoh Nilai |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| Nama Sekolah | Tabel Tracking | Sistem generate | Maks. 255 karakter | Varchar | Nama dari record pengajuan/master sekolah. | SDN Merdeka 01 |
| NPSN | Tabel/Detail | Wajib | 8 digit | Varchar/Numeric | Harus unik dan mempertahankan leading zero bila ada. | 20234567 |
| Tahapan Terakhir | Tabel Tracking | Sistem generate | \- | Enum/Varchar | Label berasal dari state machine pendaftaran. | Sinkronisasi Dapodik |
| Progress Tahap | Tabel/Detail | Sistem generate | \- | Integer/Percent | Jumlah tahap selesai/total tahap dan/atau persentase. | 3/5 tahap |
| Status Verifikasi | Tabel/Detail | Sistem generate | \- | Enum | Contoh UI: Belum Mulai, Diproses, Menunggu, Terverifikasi, Ditolak. | Menunggu |
| Tanggal Pengajuan | Detail | Sistem generate | DateTime | DateTime | Tanggal/waktu dibuatnya pengajuan. | 02/10/2026 09:42 WIB |
| Last Updated | Detail | Sistem generate | DateTime | DateTime | Waktu perubahan status/data terakhir. | 10:18 WIB |

## 

## 

## 

## 

## 

## **5.6 Dokumen & Keputusan Verifikasi**

| Field | Digunakan Pada | Wajib/Opsional | Jumlah Digit/karakter | Tipe data | Format dan Validasi | Contoh Nilai |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| Jenis Dokumen | Kelengkapan Berkas | Wajib sesuai flow | \- | Enum/Varchar | UI: Akta Sekolah, NIB, SK Pendirian Sekolah, SIOP/Surat Izin Operasional. | NIB |
| Nama File | Dokumen | Sistem generate | Maks. 255 karakter | Varchar | Nama file aman; karakter berbahaya disanitasi. | NIB.pdf |
| Ukuran File | Dokumen | Sistem generate | \- | Integer (byte) | Ditampilkan dalam KB/MB. | 860 KB |
| Status Tahap | Progres | Sistem generate | \- | Enum | Selesai, Aktif/Menunggu, Belum Mulai atau padanan final. | Menunggu Verifikasi |
| Estimasi Verifikasi | Progres | Sistem/config | \- | Duration | UI menampilkan 1-3 hari kerja. | 1-3 hari kerja |
| Keputusan | Verifikasi | Wajib saat submit | \- | Enum | Terima Akun atau Tolak Akun. | Terima Akun |
| Catatan Keputusan | Verifikasi | Opsional pada UI | Maks. TBD | Text | Tidak boleh mengandung script/HTML aktif; kebijakan mandatory saat Tolak perlu dikunci. | Dokumen lengkap dan valid. |
| Diputuskan Oleh | Audit | Sistem generate | \- | User ID | ID Admin yang menyimpan keputusan. | admin\_simas\_001 |
| Waktu Keputusan | Audit | Sistem generate | DateTime | DateTime | Timestamp server pada saat keputusan berhasil disimpan. | 02/10/2026 11:15 WIB |

# **6\. Pertanyaan Terbuka Terkait Modul Admin SIMAS**

1\. Apakah nama role final pada product adalah "Admin SIMAS" atau "Super Admin SIMAS"? Istilah harus konsisten pada UI, API role, permission, dokumentasi, dan audit log.

2\. Apa formula resmi "Total Semua Pengguna"? Apakah sekolah dihitung sebagai pengguna/akun, dan apakah siswa/murid termasuk dalam total tersebut?

3\. Apakah angka pada dashboard dihitung dari seluruh data historis, hanya akun aktif, atau mengikuti status tertentu?

4\. Berapa refresh cadence dashboard: real-time, near real-time, per jam, atau batch harian? Apakah diperlukan tombol refresh manual?

5\. Apa sumber koordinat peta sekolah dan siapa yang bertanggung jawab memperbaiki sekolah tanpa koordinat/koordinat salah?

6\. Apakah pencarian peta hanya berdasarkan nama sekolah atau juga NPSN, kota, provinsi, dan jenjang?

7\. Kapan single-use link dianggap consumed: saat pertama dibuka, setelah akun dibuat, atau setelah pengajuan berhasil disubmit?

8\. Apakah Admin boleh memiliki lebih dari satu tautan aktif sekaligus? Jika regenerate dilakukan, apakah tautan aktif sebelumnya tetap berlaku atau otomatis invalid?

9\. Kanal "Kirim Link" akan menggunakan apa: WhatsApp, email, copy-to-clipboard, atau pilihan multi-channel?

10\. Apakah masa berlaku 7 hari dapat dikonfigurasi per tautan atau selalu fixed 7 hari?

11\. Apa daftar status tautan final dan apakah Admin dapat membatalkan/revoke tautan secara manual?

12\. Flow tahap pendaftaran pada mockup belum konsisten: tahap ke-4 tertulis "Konfirmasi" pada satu frame dan "Pembayaran" pada frame lain; mana nomenklatur final?

13\. Tahap terakhir pada mockup ditulis "Aktivasi" dan "Aktivasi Akun" pada frame berbeda; label mana yang final?

14\. Apakah Sinkronisasi Dapodik benar-benar integrasi API/data eksternal, proses upload/import, atau hanya nama status bisnis? Detail teknis dan error handling perlu didefinisikan.

15\. Nama dokumen pada UI (Akta Sekolah, SIOP) belum sepenuhnya sama dengan master PRD sebelumnya (Akta Pendirian Yayasan, Surat Izin Operasional). Daftar dan nama dokumen final mana yang digunakan?

16\. Apakah "Catatan Keputusan" tetap opsional ketika Admin memilih Tolak Akun? Dari sisi operasional, alasan penolakan biasanya diperlukan agar sekolah dapat memperbaiki data.

17\. Setelah Terima Akun, apakah sekolah langsung aktif atau harus menyelesaikan tahap pembayaran/konfirmasi terlebih dahulu?

18\. Apakah SLA verifikasi final 1-3 hari kerja seperti UI, dan bagaimana kalender hari kerja/libur dihitung?

19\. Apakah keputusan verifikasi dapat dibatalkan/diubah oleh Admin setelah disimpan? Jika ya, role/approval apa yang diperlukan?

20\. Apakah sistem perlu notifikasi otomatis ke sekolah saat status berubah menjadi Menunggu, Diterima, Ditolak, atau Aktif? Kanal notifikasi belum ditentukan.

21\. Apa requirement detail untuk submenu "Proses Pendaftaran", menu "Pengguna Aktif", "Log Aktivitas", dan "Akun" yang terlihat di sidebar tetapi belum memiliki referensi layar lengkap?

22\. Apa retensi audit log dan data tautan registrasi (termasuk token yang sudah expired/used) untuk kebutuhan keamanan dan audit?

**Catatan Implementasi**

Dokumen ini sengaja tidak mengunci detail yang tidak terlihat atau belum konsisten pada referensi UI. Item pada bagian Pertanyaan Terbuka harus diputuskan oleh Product Owner/Business Analyst bersama stakeholder sebelum story terkait masuk ke Definition of Ready. Setelah keputusan final tersedia, FR, state machine status, field validation, dan acceptance criteria perlu diperbarui agar menjadi source of truth untuk Backend, Frontend, QA, DevOps, dan UI/UX.