# LiterNia - Aplikasi Berbagi Cerita (Story App)

LiterNia adalah sebuah Progressive Web App (PWA) yang dirancang untuk pengguna yang gemar menulis dan berbagi cerita. Aplikasi ini memungkinkan pengguna untuk mendaftar, masuk, dan mempublikasikan cerita mereka lengkap dengan gambar dan lokasi geografis.

Dibangun dengan fokus offline-first, aplikasi ini dapat diinstal di perangkat pengguna dan tetap fungsional tanpa koneksi internet. Cerita yang dibuat saat offline akan disimpan dalam antrian dan diunggah secara otomatis saat koneksi kembali pulih.

## 🚀 Demo Aplikasi

Anda dapat mencoba aplikasi ini secara langsung melalui tautan berikut:

**[Demo LiterNia Live](https://velvety-pithivier-707ec5.netlify.app/)**

## ✨ Fitur Utama

- **Autentikasi Pengguna**: Sistem registrasi, login, dan logout yang aman.

- **Tambah Cerita**: Pengguna dapat mengunggah cerita baru dengan deskripsi, gambar, dan lokasi GPS.

- **Upload Gambar & Kamera**: Memungkinkan upload gambar dari galeri perangkat atau mengambil foto baru langsung menggunakan kamera.

- **Geolokasi Peta (Leaflet)**:
  - Memilih lokasi cerita saat menambahkan cerita baru.
  - Melihat persebaran semua cerita di peta interaktif.
  - Filter cerita berdasarkan jarak (radius) dari lokasi pengguna.

- **Progressive Web App (PWA)**:
  - Dapat diinstal di perangkat (Add to Home Screen).
  - Berfungsi penuh saat offline menggunakan Service Worker.
  - Splash screen dan ikon adaptif (maskable).

- **Antrian Offline (Offline Queue)**: Cerita yang dibuat saat offline akan disimpan di IndexedDB dan di-upload secara otomatis ke server saat perangkat kembali online.

- **Bookmark**: Pengguna dapat menyimpan cerita favorit untuk dibaca nanti. Cerita yang di-bookmark juga tersedia secara offline.

- **Filter & Pencarian**: Filter cerita berdasarkan lokasi (radius), pencarian teks (nama/deskripsi), dan sortir (terbaru, terlama, nama).

- **Push Notifications**: Pengguna dapat berlangganan notifikasi push (membutuhkan VAPID key).

- **Desain Responsif**: Tampilan yang adaptif untuk desktop maupun perangkat mobile.

## 🛠️ Teknologi yang Digunakan

- **Core**: Vanilla JavaScript (ES6+ Modules), HTML5, CSS3
- **Bundler**: Webpack 5
- **Transpiler**: Babel
- **PWA & Offline**: Workbox, IndexedDB (via library idb)
- **Mapping**: Leaflet.js
- **API**: Terhubung dengan Dicoding Story API (Eksternal)
- **UI/UX**: SweetAlert2 (untuk notifikasi modal)
- **Development**: Webpack Dev Server

## 📁 Struktur Folder

```
Berbagi Cerita (Story App)/
├── src/
│   ├── index.html                          # File HTML utama (template)
│   ├── public/
│   │   ├── favicon.png                     # Favicon aplikasi
│   │   ├── manifest.json                   # Konfigurasi PWA
│   │   └── images/
│   │       ├── nav-back.jpg                # Background navigasi
│   │       ├── logo.png                    # Logo utama
│   │       ├── logo-liternia-192-any.png   # Icon PWA 192x192 (any)
│   │       ├── logo-liternia-192-maskable.png # Icon PWA 192x192 (maskable)
│   │       ├── logo-liternia-512-any.png   # Icon PWA 512x512 (any)
│   │       ├── logo-liternia-512-maskable.png # Icon PWA 512x512 (maskable)
│   │       ├── screenshots/
│   │       │   ├── homepage-desktop-view.png  # Screenshot desktop
│   │       │   └── homepage-mobile-view.png   # Screenshot mobile
│   │       └── shortcuts/
│   │           ├── book-open-solid-full.png   # Icon shortcut untuk stories
│   │           └── pen-to-square-solid-full.png # Icon shortcut untuk add story
│   ├── scripts/
│   │   ├── config.js                       # Konfigurasi global (API keys, DB info)
│   │   ├── index.js                        # Entry point utama aplikasi
│   │   ├── sw.js                           # Konfigurasi Service Worker (Workbox)
│   │   ├── data/
│   │   │   └── api.js                      # Modul untuk fetch data ke API
│   │   ├── pages/
│   │   │   ├── app.js                      # Kontroler utama aplikasi (renderer)
│   │   │   ├── about/
│   │   │   │   └── about-page.js           # Halaman About/Tentang
│   │   │   ├── add/
│   │   │   │   ├── add-page.js             # Halaman Tambah Cerita
│   │   │   │   └── add-presenter.js        # Presenter untuk Add Story
│   │   │   ├── bookmarks/
│   │   │   │   └── bookmarks-page.js       # Halaman Bookmark Cerita
│   │   │   ├── detail/
│   │   │   │   ├── detail-page.js          # Halaman Detail Cerita
│   │   │   │   └── detail-presenter.js     # Presenter untuk Detail
│   │   │   ├── home/
│   │   │   │   └── home-page.js            # Halaman Home/Beranda
│   │   │   ├── login/
│   │   │   │   ├── login-page.js           # Halaman Login
│   │   │   │   └── login-presenter.js      # Presenter untuk Login
│   │   │   ├── queue/
│   │   │   │   └── queue-page.js           # Halaman Antrian Offline
│   │   │   ├── register/
│   │   │   │   ├── register-page.js        # Halaman Registrasi
│   │   │   │   └── register-presenter.js   # Presenter untuk Register
│   │   │   └── stories/
│   │   │       ├── stories-page.js         # Halaman Daftar Cerita
│   │   │       └── stories-presenter.js    # Presenter untuk Stories
│   │   ├── routes/
│   │   │   ├── routes.js                   # Definisi rute (pages)
│   │   │   └── url-parser.js               # Logika untuk parsing URL hash
│   │   ├── templates.js                    # Kumpulan template HTML
│   │   └── utils/
│   │       ├── auth.js                     # Utilitas manajemen token login
│   │       ├── camera.js                   # Utilitas untuk mengakses kamera
│   │       ├── db.js                       # Utilitas IndexedDB (queue & bookmarks)
│   │       ├── geolocation.js              # Utilitas untuk mendapatkan lokasi GPS
│   │       ├── index.js                    # Export semua utilitas
│   │       ├── map.js                      # Utilitas wrapper untuk Leaflet map
│   │       └── notification-helper.js      # Utilitas untuk push notifications
│   └── styles/
│       └── styles.css                      # Semua style aplikasi
├── .gitignore                              # File yang diabaikan Git
├── package-lock.json                       # Lock file dependencies
├── package.json                            # Konfigurasi npm & dependencies
├── README.md                               # Dokumentasi proyek (file ini)
├── webpack.common.js                       # Konfigurasi Webpack umum
├── webpack.dev.js                          # Konfigurasi Webpack development
└── webpack.prod.js                         # Konfigurasi Webpack production
```

## 🚀 Cara Instalasi

Untuk menjalankan proyek ini di lingkungan lokal Anda, ikuti langkah-langkah berikut:

### 1. Clone Repositori

```bash
git clone https://github.com/MuhammadIlhamFahrezi/LiterNia-Story-App.git
cd nama-repositori
```

### 2. Instal Dependencies

Pastikan Anda memiliki Node.js (v18 atau lebih baru) dan npm terinstal.

```bash
npm install
```

### 3. Siapkan Environment Variables (.env)

Aplikasi ini membutuhkan API key untuk layanan peta.

1. Buat salinan dari file `.env.example`:

```bash
cp .env.example .env
```

2. Dapatkan API key gratis dari [MapTiler.com](https://www.maptiler.com/) (lihat tutorial di bawah).

3. Masukkan API key ke file `.env`:

```env
# .env
API_BASE_URL=https://story-api.dicoding.dev/v1
MAP_API_KEY=GANTI_DENGAN_API_KEY_MAPTILER_ANDA
```

#### 📍 Cara Mendapatkan MapTiler API Key (Opsional)

<details>
<summary><b>Klik untuk melihat tutorial</b></summary>

1. **Daftar** di [maptiler.com/cloud](https://cloud.maptiler.com/)
2. **Verifikasi** email Anda
3. **Login** ke dashboard
4. Buka menu **"API keys"** di sidebar
5. **Salin** API key default atau buat key baru
6. **Paste** ke file `.env`

**Catatan:** Free tier menyediakan 100,000 map loads/bulan. Jangan publish API key ke repository publik.

</details>

### 4. Jalankan Development Server

Ini akan menjalankan aplikasi di `http://localhost:9000` dengan hot reload.

```bash
npm run start-dev
```

## 📜 Skrip yang Tersedia

### Development

```bash
npm run start-dev
```
Menjalankan aplikasi dalam mode pengembangan menggunakan webpack-dev-server.
- Server berjalan di: `http://localhost:9000`
- Hot reload aktif (perubahan kode langsung terlihat)
- Source maps tersedia untuk debugging

### Production Build

```bash
npm run build
```
Mem-build aplikasi untuk produksi dengan optimasi penuh.
- File output disimpan di folder `dist/`
- Kode JavaScript di-minify dan di-optimize
- CSS di-extract dan di-minimize
- Service Worker di-generate otomatis
- Asset di-compress untuk performa maksimal

**Setelah build, struktur folder `dist/` akan seperti ini:**
```
dist/
├── index.html
├── bundle.[hash].js
├── styles.[hash].css
├── sw.js
├── manifest.json
└── images/
```

### Testing Production Build

```bash
npm run serve
```
Menjalankan server statis untuk menguji hasil build produksi secara lokal.
- Menyajikan file dari folder `dist/`
- Server berjalan di: `http://localhost:8080` (atau port lain jika 8080 terpakai)
- Berguna untuk memastikan PWA berfungsi dengan baik sebelum deploy
- Service Worker dapat diuji dalam kondisi produksi

**Catatan**: Pastikan Anda sudah menjalankan `npm run build` terlebih dahulu sebelum menggunakan `npm run serve`.

## 📝 Lisensi

Proyek ini dibuat untuk tujuan pembelajaran dan portfolio.

## 👨‍💻 Pengembang

Dikembangkan dengan ❤️ untuk proyek submission Dicoding

---

**Selamat mencoba LiterNia! Jangan lupa untuk membagikan cerita Anda! 📖✨**