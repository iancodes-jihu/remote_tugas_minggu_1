# FloodWatch IoT - Sistem Monitoring Ketinggian Air & Peringatan Dini Banjir Rob

Repositori ini memuat berkas Milestone Proyek Individu Pertemuan 2 untuk Mata Kuliah **Pemrograman Web (26TJ453127)**, Program Studi Sarjana Teknik Komputer, Fakultas Teknik, Universitas Borneo Tarakan. Proyek berfokus pada penyusunan struktur dokumen HTML5 semantik murni, hierarki heading logis, keterhubungan form masukan, pemenuhan aksesibilitas dasar (WCAG), serta penerapan Git flow.

---

## 📚 Identitas Mahasiswa

| Parameter          | Keterangan                                                       |
| :----------------- | :--------------------------------------------------------------- |
| **Mata Kuliah**    | Pemrograman Web (26TJ453127)                                     |
| **Nama Mahasiswa** | Muhammad Andrian Syukur Ramadhan                                 |
| **NPM**            | 2440304014                                                       |
| **Program Studi**  | Sarjana Teknik Komputer                                          |
| **Milestone**      | Tugas 2 - Struktur Halaman Proyek Individu & Aksesibilitas Dasar |
| **Status Uji**     | Terverifikasi di Localhost & Selesai                             |

---

## 📝 Deskripsi & Konteks Proyek

Kota Tarakan memiliki kawasan pesisir yang rentan terhadap fenomena banjir pasang air laut (banjir rob). **FloodWatch IoT** dirancang sebagai antarmuka sistem telemetri pemantauan ketinggian air secara berkala guna mendukung mitigasi bencana di wilayah pesisir.

Struktur semantik dokumen `index.html` terdiri dari:

1. **Header & Aksesibilitas Awal**: Memuat _skip link_ aksesibilitas (`#main`), penjenamaan logo berbasis link relatif, heading utama `<h1>`, serta `<nav>` penunjuk section.
2. **Overview Sistem (`#about`)**: Deskripsi tujuan instrumen mitigasi pesisir dan diagram alir sensor pendeteksi muka air.
3. **Telemetri & Node Lapangan (`#layanan`)**: Visualisasi grafik tren pasang surut 24 jam serta kartu telemetri node sensor aktif menggunakan elemen `<article>` mandiri.
4. **Pelaporan Kejadian Lapangan (`#kontak`)**: Formulir interaktif warga untuk melaporkan genangan lokal dengan binding eksplisit pasangan atribut `label for` dan `input id`.
5. **Footer**: Informasi hak cipta dan identitas kelembagaan institusi.

---

## ♿ Tabel Checklist Aksesibilitas Dasar

| Parameter Aksesibilitas  | Implementasi pada FloodWatch IoT                                                                                                                        | Status Verifikasi |
| :----------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------ | :---------------- |
| **Atribut `lang`**       | Mendeklarasikan `<html lang="id">` pada elemen root untuk kompatibilitas aksen pembaca layar (_screen reader_).                                         | Terpenuhi         |
| **Hierarki Heading**     | Terstruktur linier tanpa melompati level: `1x <h1>` (judul sistem), `3x <h2>` (tiap section), dan `3x <h3>` (tiap unit artikel sensor).                 | Terpenuhi         |
| **Atribut `alt` Gambar** | Deskripsi kontekstual informatif terpasang pada diagram arsitektur dan grafik telemetri; atribut kosong (`alt=""`) digunakan khusus elemen dekoratif.   | Terpenuhi         |
| **Label Form**           | Seluruh kontrol input (`text`, `email`, `select`, `textarea`) terikat secara programatik dengan `<label>` menggunakan atribut `for` dan `id`.           | Terpenuhi         |
| **Teks Link Deskriptif** | Tersedia skip-link menuju konten utama (`#main`) dan menu navigasi dengan penamaan fungsi yang spesifik, menghindari teks generik ("klik di sini").     | Terpenuhi         |
| **Navigasi Keyboard**    | Seluruh tautan dan kontrol formulir dapat ditelusuri urut menggunakan tombol `Tab` dan dieksekusi dengan `Enter` tanpa jebakan fokus (_keyboard trap_). | Terpenuhi         |

---

## 📁 Struktur Direktori Proyek

```text
pemweb-obe/
├── asset/
│   ├── arsitektur_iot.png
│   ├── grafik_tren_air.png
│   └── status_node_lingkas.png
├── docs/
│   ├── sitemap_wireframe.png
│   └── screenshot_localhost.png
├── index.html
└── README.md
```
