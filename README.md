# Floodwatch IoT — Pemantauan Pesisir Tarakan

Dashboard web full-stack untuk pemantauan ketinggian muka air laut, kecepatan aliran, dan tinggi gelombang di wilayah pesisir Tarakan (*Juata Laut*, *Lingkas Ujung*, dan *Mamburungan*).

- **Alamat Aplikasi Online:** https://floodwatc.kesug.com/?i=1
- **Versi Calon Rilis:** `v1.0.0-rc1`
- **Repositori:** https://github.com/iancodes-jihu/remote_tugas_minggu_1

---

## 1. Masalah & Pengguna Sasaran

Wilayah pesisir Tarakan membutuhkan pemantauan tinggi muka air dan gelombang yang mudah dibaca dalam satu antarmuka terpusat. Aplikasi ini ditujukan bagi petugas pemantau pesisir dan masyarakat umum untuk memantau kondisi tiap stasiun, melihat tren kenaikan air, serta mengenali status risiko (*Normal*, *Waspada*, *Siaga*) secara cepat.

---

## 2. Fitur Utama

- **Ringkasan Sistem** — Kartu KPI dinamis (muka air tertinggi + indikator tren `↑ Naik` / `→ Stabil` / `↓ Surut`, rata-rata kecepatan aliran, status risiko, dan tinggi gelombang tertinggi + *sparkline*), grafik SVG tren muka air per stasiun (hingga 24 pembacaan terakhir), pengaturan batas siaga (50–500 cm, kelipatan 10), dan ringkasan stasiun.
- **Stasiun & Sensor** — Peta interaktif multi-stasiun (Leaflet + OpenStreetMap) dengan penanda berwarna sesuai status, kartu telemetri per stasiun, panel detail + link Google Maps, serta panel **Simulasi Kirim Data Sensor** untuk menguji input pembacaan baru ke database.
- **Peta & Grafik Gelombang** — Grafik batang SVG rata-rata tinggi gelombang bulanan dan tabel riwayat bulanan per stasiun.
- **Log Aktivitas** — Daftar hingga 40 riwayat pembacaan terbaru dari MySQL dengan filter berdasarkan **Stasiun** dan **Status**, serta tombol **Unduh CSV**.
- **Auto-Refresh & Fallback Lokal** — Melakukan *refresh* otomatis setiap 30 detik saat terhubung ke MySQL, dan tetap dapat berjalan menggunakan data simulasi lokal apabila API database belum tersedia.

---

## 3. Arsitektur & Teknologi

- **Frontend:** HTML5 semantik, CSS3 responsif, JavaScript ES Modules tanpa framework/build step, Leaflet.js (OpenStreetMap).
- **Backend:** PHP (kompatibel PHP 7.4+ / 8.x) dengan PDO MySQL *prepared statements*.
- **Basis Data:** MySQL / MariaDB dengan 3 tabel relasional (`stations`, `sensor_readings`, `wave_history`).

```text
index.html                  Struktur dashboard dan panel navigasi
css/styles.css              Tema terang, layout responsif, dan styling komponen
js/app.js                   State management, fetch API, render DOM/SVG, peta Leaflet, ekspor CSV
api/db.php                  Helper pembaca .env, koneksi PDO, dan respons JSON
api/stations.php            Endpoint GET daftar stasiun, 24 pembacaan terakhir, dan 40 log aktivitas
api/ingest.php              Endpoint POST untuk validasi dan penyimpanan pembacaan sensor baru
database.sql                Skema lengkap dan data awal untuk instalasi baru
database_migration_v2.sql   Skrip migrasi aman (kolom koordinat & indeks waktu) untuk DB yang sudah ada
.env.example                Template variabel lingkungan database
.htaccess                   Proteksi Apache agar file .env tidak dapat diakses via HTTP
```

---

## 4. Instalasi & Konfigurasi Lokal (Laragon + MySQL)

1. Letakkan folder proyek di direktori web Laragon, misalnya `C:\laragon\www\pemweb-obe`.
2. Jalankan **Apache** dan **MySQL** melalui Laragon.
3. Buat database di phpMyAdmin (mis. `floodwatch_db`), lalu impor `database.sql` (atau jalankan `database_migration_v2.sql` jika tabel v1 sudah ada sebelumnya).
4. Salin `.env.example` menjadi `.env`, lalu sesuaikan `DB_HOST`, `DB_NAME`, `DB_USER`, dan `DB_PASSWORD`.
5. Buka `http://localhost/pemweb-obe/`. Jika database tersambung, indikator header menampilkan **LIVE DB** dan **MySQL terhubung**.

### Publikasi ke InfinityFree

1. Di panel InfinityFree, buat database MySQL dan impor `database.sql` (atau jalankan `database_migration_v2.sql` untuk memperbarui tabel yang sudah ada).
2. Unggah berkas proyek (`index.html`, `css/`, `js/`, `api/`, `.htaccess`, dan `.env` khusus kredensial hosting) ke `/htdocs` melalui FileZilla/WinSCP.
3. Jangan menimpa `.env` di hosting dengan `.env` lokal saat melakukan sinkronisasi file.

---

## 5. Dokumentasi API Aktual

Seluruh endpoint mengembalikan `Content-Type: application/json; charset=utf-8` dengan `Cache-Control: no-store`.

| Metode | Endpoint | Tujuan | Autentikasi / Catatan | Permintaan | Respons Utama | Status HTTP |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/stations.php` | Mengambil daftar stasiun aktif, pembacaan terbaru, 24 histori per stasiun, riwayat gelombang bulanan, dan 40 log aktivitas | Publik (baca data pemantauan) | Tidak ada parameter | `{ stations: [...], logs: [...], serverTime }` | `200` / `503` |
| `POST` | `/api/ingest.php` | Menyimpan pembacaan sensor baru ke tabel `sensor_readings` | Opsional `INGEST_KEY` bila diatur di `.env` | JSON / Form (`stationId`, `levelCm`, `flowMs`, `waveM`) | `{ ok: true, reading: {...} }` | `201` / `400` / `401` / `404` / `422` / `503` |

### Contoh Permintaan & Respons `POST /api/ingest.php`

Permintaan (`application/json`):
```json
{
  "stationId": "juata-laut",
  "levelCm": 142,
  "flowMs": 0.55,
  "waveM": 1.1
}
```

Respons sukses (`201 Created`):
```json
{
  "ok": true,
  "reading": {
    "id": 22,
    "stationId": "juata-laut",
    "stationName": "Juata Laut",
    "levelCm": 142,
    "flowMs": 0.55,
    "waveM": 1.1
  }
}
```

Respons gagal validasi (`422 Unprocessable Entity`):
```json
{
  "error": "Nilai sensor di luar rentang wajar."
}
```

---

## 6. Panduan Pengguna

1. **Memantau Ringkasan Kondisi:** Buka halaman utama (`?view=overview`) untuk melihat tinggi muka air tertinggi, kecepatan aliran rata-rata, status risiko, tinggi gelombang, serta grafik tren muka air. Gunakan dropdown stasiun pada panel grafik untuk mengganti titik pantau.
2. **Mengatur Batas Siaga:** Pada panel *Batas siaga muka air*, masukkan nilai kelipatan 10 antara `50`–`500` cm lalu klik **Simpan batas**. Status berubah menjadi **Waspada** pada 80% batas dan **Siaga** saat mencapai 100% batas.
3. **Melihat Peta & Detail Stasiun:** Buka tab **Stasiun & Sensor** (`?view=stations`), klik penanda stasiun pada peta atau kartu stasiun untuk melihat detail sensor dan tautan Google Maps.
4. **Menguji Input Data Sensor:** Pada tab **Stasiun & Sensor**, pilih stasiun di panel *Simulasi Kirim Data Sensor*, isi nilai atau klik tombol preset (*Contoh Normal* / *Contoh Waspada* / *Contoh Siaga*), lalu klik **Kirim Pembacaan Sensor**.
5. **Melihat & Mengunduh Log:** Buka tab **Log Aktivitas** (`?view=logs`), saring riwayat berdasarkan stasiun/status, lalu klik **↓ Unduh CSV** untuk menyimpan salinan tabel.

---

## 7. Keamanan & Pengujian

- **Proteksi Kredensial:** File `.env` diabaikan oleh `.gitignore` dan diblokir dari akses HTTP langsung melalui `.htaccess` (`Require all denied`).
- **Pencegahan SQL Injection:** Seluruh query input dan parameter pada `api/stations.php` dan `api/ingest.php` memakai PDO *prepared statements* serta validasi tipe/rentang di server (`levelCm` 0–600, `flowMs` 0–10, `waveM` 0–15).
- **Pencegahan XSS:** Seluruh elemen dinamis di `js/app.js` dibuat melalui DOM API (`createElement`, `textContent`, `replaceChildren`) tanpa `innerHTML`.
- **Verifikasi:** Validasi sintaks JavaScript (`node --check js/app.js`) dan kompatibilitas PHP 7.4+ telah diperiksa, serta uji responsif mobile tersedia melalui DevTools browser.

---

## 8. Catatan Rilis & Penggunaan AI

- **Rilis `v1.0.0-rc1`:** Menyatukan integrasi dashboard dinamis, peta multi-stasiun Leaflet, endpoint `api/ingest.php`, filter/ekspor log CSV, migrasi skema koordinat, dan dokumentasi final.
- **Catatan Penggunaan AI:** Didokumentasikan secara transparan pada [AI_USAGE_LOG.md](AI_USAGE_LOG.md).
