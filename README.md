# Floodwatch IoT

Dashboard web simulasi pemantauan banjir pesisir dan muka air laut di Tarakan. Aplikasi menggunakan HTML semantik, CSS responsif, dan JavaScript ES Modules tanpa framework atau proses build.

## Menjalankan aplikasi

1. Letakkan folder proyek di direktori web Laragon, misalnya `C:\laragon\www\pemweb-obe`.
2. Jalankan Apache melalui Laragon.
3. Buka `http://localhost/pemweb-obe/`.

Embed Google Maps memerlukan koneksi internet. Data sensor dan riwayat gelombang pada proyek ini merupakan data simulasi, bukan telemetri perangkat lapangan.

## Tampilan dashboard

- **Ringkasan Sistem** — KPI ketinggian air, kecepatan aliran, risiko, gelombang, tren muka air, ringkasan stasiun, dan pengaturan batas siaga.
- **Stasiun & Sensor** — kartu interaktif untuk Juata Laut, Lingkas Ujung, dan Mamburungan. Memilih kartu memperbarui detail sensor dan peta lokasi.
- **Peta & Grafik Gelombang** — tabel rata-rata gelombang bulanan dan grafik batang yang dibuat dari dataset tabel yang sama.
- **Log Aktivitas** — ringkasan pembacaan dan notifikasi tiap stasiun.

Batas siaga dapat diatur dari 50 hingga 500 cm dengan kelipatan 10 cm. Status ringkasan menjadi waspada saat pembacaan tertinggi mencapai 80% dari batas, dan siaga saat batas tercapai. Batas ini, tab aktif, dan stasiun terpilih disimpan pada `localStorage` agar pilihan pulih setelah halaman dimuat ulang. Nilai ini hanya preferensi antarmuka, bukan informasi sensitif.

## Berkas utama

```text
index.html       Struktur halaman dan panel navigasi
css/styles.css   Tema terang dan layout responsif
js/app.js        Data simulasi, render DOM, navigasi, dan interaksi
```

Seluruh konten dinamis dibuat menggunakan DOM API (`createElement`, `textContent`, `append`, dan `replaceChildren`); tidak menggunakan `innerHTML`.

## Menghubungkan MySQL di InfinityFree

Dashboard mengambil daftar stasiun, pembacaan terbaru, dan riwayat gelombang dari `api/stations.php`. Jika API belum bisa terhubung, halaman tetap berjalan memakai data simulasi.

1. Di InfinityFree, buat database lewat **MySQL Databases**. Catat hostname MySQL, nama database lengkap, username, dan password yang ditampilkan panel. Jangan gunakan `localhost` kecuali panel secara khusus menyebutkannya.
2. Buka phpMyAdmin untuk database tersebut, pilih **Import**, lalu unggah `database.sql` dari proyek ini. Berkas itu membuat tabel dan mengisi data contoh; berkas ini tidak membuat database hosting.
3. Salin `.env.example` menjadi `.env`, lalu isi `DB_HOST`, `DB_NAME`, `DB_USER`, dan `DB_PASSWORD` sesuai informasi MySQL dari panel. `.env` diabaikan Git dan dilindungi agar tidak bisa diunduh langsung.
4. Unggah berkas proyek ke `htdocs`/`public_html` hosting, termasuk `.env` yang sudah diisi dan direktori `api`. Pastikan `.htaccess` ikut diunggah agar `.env` tidak dapat diakses melalui URL.
5. Buka `https://domain-anda/api/stations.php`. Jika berhasil, responsnya berupa JSON daftar stasiun; dashboard akan menampilkan status **MySQL terhubung**.

Data yang disertakan adalah data contoh praktikum. Ganti atau tambahkan baris `sensor_readings` dan `wave_history` dengan data sensor Anda setelah impor. Jangan pernah mengirim password database melalui chat atau mengunggah `.env` ke repositori publik.

## Membuka tampilan tertentu

Tambahkan parameter `view` pada URL untuk membuka satu panel secara langsung, misalnya saat mengimpor tampilan satu per satu ke HTML to Figma:

- `?view=overview` — Ringkasan Sistem
- `?view=stations` — Stasiun & Sensor
- `?view=waves` — Peta & Grafik Gelombang
- `?view=logs` — Log Aktivitas
