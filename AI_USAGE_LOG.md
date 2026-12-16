# 📝 Jurnal Penggunaan AI (AI Usage Log)

Dokumen ini mencatat riwayat penggunaan asisten AI dalam membantu pengerjaan praktikum pemrograman web.

---

## 📋 Log Riwayat Penggunaan AI

| Tanggal | Tujuan Penggunaan AI | Prompt Ringkas | Hasil | Verifikasi | Keputusan Mahasiswa |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 26-08-2026 | Membuat berkas dasar `index.html` | "bantu saya untuk Buat file `index.html` berisi struktur HTML minimum..." dan disederhanakan ke 20 baris. | Kode HTML 20 baris yang valid dengan gaya minimalis. | Berkas berhasil dibuat dan diuji secara visual. | Menerima kode dan menyimpannya sebagai file `index.html` utama. |
| 26-08-2026 | Troubleshooting error Git Push | Mengirimkan log error `src refspec main` dan URL remote `...` yang salah. | Solusi penggantian nama cabang lokal ke `main` dan perintah `git remote set-url origin <URL>`. | Berkas sukses di-push ke repositori GitHub. | Mengubah nama cabang menjadi `main`, mereset remote URL yang salah, dan melakukan push ulang. |
| 26-08-2026 | Membuat dokumentasi `README.md` | "Buat `README.md` berisi identitas mata kuliah, deskripsi singkat proyek..." | Dibuatkan kerangka dokumen markdown yang rapi dan terstruktur. | Berkas berhasil dibuat dan dilengkapi manual dengan nama/NPM. | Menggunakan berkas tersebut sebagai halaman dokumentasi utama proyek. |
| 26-08-2026 | Membuat jurnal log penggunaan AI | "Buat `AI_USAGE_LOG.md` dengan kolom tanggal, tujuan penggunaan AI..." | Dibuatkan kerangka log penggunaan AI berbentuk tabel Markdown. | Berkas log berhasil dibuat dan disesuaikan dengan aktivitas nyata. | Menyimpan berkas ini sebagai bukti kepatuhan pengerjaan mandiri berbantuan AI. |
| 02-09-2026 | Pengerjaan Modul 02 & Aksesibilitas | "Gunakan Level 1 - Mentor Mode, bimbing alur pengerjaan Modul 02, penjelasan alt text, form label, dan panduan titik screenshot..." | Bimbingan alur kerja praktikum, penjelasan konsep semantik & alt text, serta titik baris screenshot laporan. | Berkas `index.html` diketik mandiri oleh mahasiswa, struktur & alt text terverifikasi di localhost. | Menuliskan struktur HTML secara mandiri, mendokumentasikan log AI, dan mengumpulkan screenshot sesuai indikator RPS. |
| 16-12-2026 | Pengembangan Fitur v2 (Grafik Dinamis, Peta Multi-Stasiun, API Ingest, & Log CSV) | Meminta rancangan modifikasi dan implementasi dashboard dinamis terhubung MySQL (`api/db.php`, `api/stations.php`, `api/ingest.php`, `database_migration_v2.sql`, serta pembaruan `index.html`, `css/styles.css`, `js/app.js`) berbasis referensi dashboard monitoring pesisir. | Dihasilkan endpoint `POST api/ingest.php` dengan PDO prepared statement, grafik SVG tren muka air dinamis, peta Leaflet multi-stasiun, filter & ekspor CSV log aktivitas, serta penyesuaian kompatibilitas PHP 7.4+. | Sintaks JavaScript dicek dengan `node --check js/app.js` (`JS_OK`), kode PHP ditinjau kompatibilitas PHP 7.4+, dan perubahan diuji alur sinkronisasi Git/hosting. | Menyetujui rancangan modifikasi, memisahkan file migrasi database untuk hosting InfinityFree, dan memverifikasi alur demo serta keamanan `.env`/`.htaccess`. |
| 16-12-2026 | Finalisasi Dokumentasi, Rilis RC1 & Naskah Video Demo | Meminta penyusunan dokumentasi API & panduan pengguna di `README.md` serta naskah presentasi video demo sesuai rubrik Pertemuan 15. | `README.md` dilengkapi dokumentasi endpoint aktual, panduan pengguna, dan catatan keamanan; disusun pula naskah alur demo 8–12 menit. | Memeriksa kesesuaian isi `README.md` dengan implementasi aktual di `api/` dan `js/app.js`. | Menerapkan dokumentasi final, merilis tag `v1.0.0-rc1`, dan menggunakan naskah sebagai panduan rekaman video demo individual. |

---

## 📌 Catatan Tambahan
* Penggunaan AI ditujukan sebagai alat bantu efisiensi pengerjaan (*co-pilot*), pemecahan masalah (*debugging*), dan penyusunan dokumentasi.
* Seluruh kode hasil keluaran AI telah dibaca, dipahami, dan disesuaikan dengan kebutuhan praktikum secara mandiri.
