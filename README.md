# Praktikum Pemrograman Web - Modul 02

Repositori ini berisi proyek individu untuk Praktikum Pemrograman Web yang mencakup struktur HTML5, hierarki heading, aksesibilitas gambar (`alt`), keterhubungan form label, serta petunjuk penyiapan server lokal menggunakan Laragon 5.

---

## 📚 Identitas Mata Kuliah

| Detail            | Informasi                                             |
| :---------------- | :---------------------------------------------------- |
| **Mata Kuliah**   | Pemrograman Web (26TJ453127)                          |
| **Nama**          | Muhammad Andrian Syukur Ramadhan                      |
| **NPM**           | 2440304014                                            |
| **Program Studi** | Sarjana Teknik Komputer                               |
| **Tugas**         | Modul 02 - Struktur HTML5 dan Aksesibilitas Web Dasar |
| **Status**        | Selesai                                               |

---

## 📝 Deskripsi Proyek

Proyek ini mengangkat topik **FloodWatch IoT - Monitoring Ketinggian Air dan Peringatan Dini Banjir Rob** untuk wilayah pesisir. Halaman web ini memuat:

1. **Header & Navigasi**: Logo beranda, judul sistem `<h1>`, dan tautan menu navigasi (`#about`, `#layanan`, `#kontak`).
2. **Overview Sistem (`#about`)**: Deskripsi sistem peringatan dini beserta diagram sensor pendeteksi ketinggian air.
3. **Data Sensor & Artikel (`#layanan`)**: Visualisasi grafik tren air laut dan kartu status node sensor pesisir (`.article`).
4. **Form Kontak Darurat (`#kontak`)**: Form pelaporan dengan keterhubungan `<label for="email">` dan `<input id="email">`.
5. **Footer**: Informasi hak cipta program studi.

---

## ✅ Catatan Fitur yang Selesai (Modul 02)

- [x] Structure halaman terstruktur (`header`, `nav`, `main`, 3 `section`, 1 `article`, 1 `form`, dan `footer`).
- [x] Hierarchy heading logis diawali `<h1>` $\rightarrow$ `<h2>` $\rightarrow$ `<h3>`.
- [x] Penerapan 5 contoh `alt` text gambar (2 informatif, 2 dekoratif `alt=""`, 1 gambar link).
- [x] Form kontak dengan `<label>` yang terhubung ke `<input>` melalui atribut `for` dan `id`.
- [x] Pengujian navigasi urutan fokus keyboard menggunakan tombol `Tab`.
- [x] Version control Git dengan branch `feature/struktur-home` dan commit bermakna.

---

## 🛠️ Teknologi yang Digunakan

- **HTML5**: Struktur utama halaman web.
- **CSS3**: Desain tampilan responsif (menggunakan _system font fallback_).
- **Laragon 5**: Server lokal (_Local Development Environment_) berbasis Apache/Nginx.
- **Git & GitHub**: Version control system untuk pelacakan kode.

---

## 🚀 Cara Menjalankan Proyek di Laragon 5

Ikuti langkah-langkah berikut untuk menjalankan proyek ini pada komputer lokal Anda:

### 1. Salin Proyek ke Direktori Laragon

Pastikan folder proyek `pemweb-obe` berada di dalam direktori `www` milik Laragon Anda.

> [!NOTE]
> Jalur direktori default biasanya berada di: `C:\laragon\www\pemweb-obe`

### 2. Jalankan Server Laragon

1. Buka aplikasi **Laragon 5**.
2. Klik tombol **"Start All"** untuk menjalankan layanan Apache (Web Server) dan MySQL.

### 3. Akses Melalui Browser

Buka browser favorit Anda dan akses proyek menggunakan salah satu tautan berikut:

- **URL Lokal (Default Host):**
  ```text
  http://localhost/pemweb-obe/
  ```
- **URL Lokal (Auto Virtual Host - jika aktif):**
  ```text
  http://pemweb-obe.test
  ```

---

## 🌐 URL Akses Lokal

- Utama: [http://localhost/pemweb-obe/](http://localhost/pemweb-obe/)
