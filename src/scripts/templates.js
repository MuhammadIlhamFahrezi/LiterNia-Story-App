import { showFormattedDate } from "./utils/index";

const createHeaderTemplate = () => `
  <section class="logo-kiri">
    <a href="#/" class="logo-link" aria-label="LiterNia Home">
      <img src="./images/logo-liternia.png" alt="Logo LiterNia" class="logo-gambar">
      <div class="teks-logo">
        <h1 class="nama-website">
          <span class="teks-liter">LITER</span><span class="teks-nia">NIA</span>
        </h1>
        <p class="slogan">TULIS BAGIKAN</p>
      </div>
    </a>
  </section>
  <button id="drawer-button" class="tombol-menu-mobile" aria-label="Buka menu navigasi">
    <i class="fa-solid fa-bars-staggered" aria-hidden="true"></i>
  </button>
  <div class="wadah-gambar">
    <img src="./images/nav-back.jpg" alt="Dekorasi header">
  </div>
`;

const createNavBarTemplate = (isLoggedIn) => {
  const navItems = isLoggedIn
    ? `
        <li class="item-menu"><a href="#/"><i class="fa-solid fa-house" aria-hidden="true"></i> Home</a></li>
        <li class="item-menu"><a href="#/stories"><i class="fa-solid fa-book-open" aria-hidden="true"></i> Stories</a></li>
        <li class="item-menu"><a href="#/add"><i class="fa-solid fa-pen-to-square" aria-hidden="true"></i> Add Story</a></li>
        <li class="item-menu"><a href="#/queue"><i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i> Antrian</a></li>
        <li class="item-menu"><a href="#/bookmarks"><i class="fa-solid fa-bookmark" aria-hidden="true"></i> Bookmarks</a></li>
        <li class="item-menu"><a href="#/about"><i class="fa-solid fa-circle-info" aria-hidden="true"></i> Tentang</a></li>
        <li class="item-menu">
          <button id="notification-toggle" class="tombol-keluar">
            <i class="fa-solid fa-bell" aria-hidden="true"></i> Aktifkan Notifikasi
          </button>
        </li>
        <li class="item-menu"><button id="tombol-keluar" class="tombol-keluar"><i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i> Logout</button></li>
      `
    : `
        <li class="item-menu"><a href="#/"><i class="fa-solid fa-house" aria-hidden="true"></i> Home</a></li>
        <li class="item-menu"><a href="#/register"><i class="fa-solid fa-user-plus" aria-hidden="true"></i> Daftar</a></li>
        <li class="item-menu"><a href="#/login"><i class="fa-solid fa-right-to-bracket" aria-hidden="true"></i> Masuk</a></li>
        <li class="item-menu"><a href="#/about"><i class="fa-solid fa-circle-info" aria-hidden="true"></i> Tentang</a></li>
      `;

  return `
    <button class="tombol-tutup-menu" aria-label="Tutup menu navigasi">
      <i class="fa-solid fa-xmark" aria-hidden="true"></i>
    </button>
    <ul class="daftar-menu">
      ${navItems}
    </ul>
    <div></div> `;
};

const createFooterTemplate = () => `
  <div class="footer-atas">
    <div class="footer-logo">
      <div class="teks-logo">
        <h3 class="nama-website">
          <span class="teks-liter">LITER</span><span class="teks-nia">NIA</span>
        </h3>
        <p class="slogan">TULIS BAGIKAN</p>
      </div>
    </div>
    <div class="footer-about">
      <p>
        LiterNia adalah platform digital yang didedikasikan untuk para
        penulis dan pembaca di seluruh Indonesia. Kami percaya bahwa setiap
        orang memiliki cerita yang layak untuk dibagikan dan didengar.
      </p>
    </div>
    <div class="footer-ikon">
      <img src="./images/logo-liternia.png" alt="Logo LiterNia" class="footer-logo-gambar">
    </div>
  </div>
  <div class="footer-bawah">
    <p>Â© 2025 LiterNia. All rights reserved.</p>
  </div>
`;

const createRegisterFormTemplate = () => `
  <section class="wadah-registrasi">
    <h2>Daftar</h2>
    <div id="loading-indicator" class="loading-indicator" style="display: none;">Loading...</div>
    <div id="error-message" class="error-message" style="display: none;"></div>
    <div id="success-message" class="success-message" style="display: none;"></div>
    <form id="register-form">
      <div class="grup-form">
        <label for="register-name">Nama <span class="required-star">*</span></label>
        <div class="input-ikon">
          <input type="text" id="register-name" name="name" placeholder="Nama Lengkap Anda" required minlength="3" autocomplete="name"/>
          <i class="fa-solid fa-user" aria-hidden="true"></i>
        </div>
        <div id="name-tooltip" class="password-tooltip" style="display: none;">
          <p class="tooltip-title">Nama harus memenuhi:</p>
          <ul class="password-requirements">
            <li id="req-name-not-empty" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Nama tidak boleh kosong</span>
            </li>
            <li id="req-name-length" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Minimal 3 karakter</span>
            </li>
          </ul>
        </div>
        <small id="name-error" class="field-error-message" style="display: none;"></small>
      </div>
      <div class="grup-form">
        <label for="register-email">Email <span class="required-star">*</span></label>
        <div class="input-ikon">
          <input type="email" id="register-email" name="email" placeholder="masukkan@email.com" required autocomplete="email"/>
          <i class="fa-solid fa-envelope" aria-hidden="true"></i>
        </div>
        <div id="email-tooltip" class="password-tooltip" style="display: none;">
          <p class="tooltip-title">Email harus memenuhi:</p>
          <ul class="password-requirements">
            <li id="req-email-not-empty" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Email tidak boleh kosong</span>
            </li>
            <li id="req-email-at" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Mengandung tanda @ (at)</span>
            </li>
            <li id="req-email-domain" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Memiliki domain (contoh: gmail.com)</span>
            </li>
            <li id="req-email-format" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Format email valid</span>
            </li>
          </ul>
        </div>
        <small id="email-error" class="field-error-message" style="display: none;"></small>
      </div>
      <div class="grup-form">
        <label for="register-password">Password <span class="required-star">*</span></label>
        <div class="input-ikon-password">
          <input type="password" id="register-password" name="password" placeholder="••••••••" required minlength="8" autocomplete="new-password"/>
          <button type="button" class="toggle-password" aria-label="Tampilkan password" tabindex="-1">
            <i class="fa-solid fa-eye" aria-hidden="true"></i>
          </button>
        </div>
        <div id="password-tooltip" class="password-tooltip" style="display: none;">
          <p class="tooltip-title">Password harus memenuhi:</p>
          <ul class="password-requirements">
            <li id="req-length" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Minimal 8 karakter</span>
            </li>
            <li id="req-upper" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Minimal 1 huruf besar (A-Z)</span>
            </li>
            <li id="req-lower" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Minimal 1 huruf kecil (a-z)</span>
            </li>
            <li id="req-number" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Minimal 1 angka (0-9)</span>
            </li>
          </ul>
        </div>
        <small id="password-error" class="field-error-message" style="display: none;"></small>
      </div>
      <button type="submit" class="tombol-kirim">Daftar</button>
      <p class="link-login">
        Sudah Memiliki Akun? <a href="#/login">Masuk</a>
      </p>
    </form>
  </section>
`;

const createLoginFormTemplate = () => `
  <section class="wadah-registrasi">
    <h2>Masuk</h2>
    <div id="loading-indicator" class="loading-indicator" style="display: none;">Loading...</div>
    <div id="error-message" class="error-message" style="display: none;"></div>
    <form id="login-form">
      <div class="grup-form">
        <label for="login-email">Email <span class="required-star">*</span></label>
        <div class="input-ikon">
          <input type="email" id="login-email" name="email" placeholder="masukkan@email.com" required autocomplete="email"/>
          <i class="fa-solid fa-envelope" aria-hidden="true"></i>
        </div>
        <div id="email-tooltip" class="password-tooltip" style="display: none;">
          <p class="tooltip-title">Email harus memenuhi:</p>
          <ul class="password-requirements">
            <li id="req-email-not-empty" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Email tidak boleh kosong</span>
            </li>
            <li id="req-email-at" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Mengandung tanda @ (at)</span>
            </li>
            <li id="req-email-domain" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Memiliki domain (contoh: gmail.com)</span>
            </li>
            <li id="req-email-format" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Format email valid</span>
            </li>
          </ul>
        </div>
        <small id="email-error" class="field-error-message" style="display: none;"></small>
      </div>
      <div class="grup-form">
        <label for="login-password">Password <span class="required-star">*</span></label>
        <div class="input-ikon-password">
          <input type="password" id="login-password" name="password" placeholder="••••••••" required minlength="8" autocomplete="current-password"/>
          <button type="button" class="toggle-password" aria-label="Tampilkan password" tabindex="-1">
            <i class="fa-solid fa-eye" aria-hidden="true"></i>
          </button>
        </div>
        <div id="password-tooltip" class="password-tooltip" style="display: none;">
          <p class="tooltip-title">Password harus memenuhi:</p>
          <ul class="password-requirements">
            <li id="req-length" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Minimal 8 karakter</span>
            </li>
            <li id="req-upper" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Minimal 1 huruf besar (A-Z)</span>
            </li>
            <li id="req-lower" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Minimal 1 huruf kecil (a-z)</span>
            </li>
            <li id="req-number" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Minimal 1 angka (0-9)</span>
            </li>
          </ul>
        </div>
        <small id="password-error" class="field-error-message" style="display: none;"></small>
      </div>
      <button type="submit" class="tombol-kirim">Masuk</button>
      <p class="link-login">
        Belum Memiliki Akun? <a href="#/register">Daftar</a>
      </p>
    </form>
  </section>
`;

const createStoryItemTemplate = (story) => `
  <article class="kartu-cerita" data-story-id="${story.id}" data-lat="${
    story.lat
  }" data-lon="${story.lon}">
    <div class="info-penulis">
      <a href="#/detail/${story.id}" aria-label="Detail cerita oleh ${
        story.name || "Anonim"
      }">
        <span class="nama-penulis">${story.name || "Anonim"}</span>
      </a>
      <span class="tanggal-post">
        <i class="fa-regular fa-clock" aria-hidden="true"></i> ${showFormattedDate(
          story.createdAt
        )}
      </span>
       <span class="lokasi-post">
         <i class="fa-solid fa-map-marker-alt" aria-hidden="true"></i>
         ${
           story.lat !== null &&
           story.lon !== null &&
           !isNaN(parseFloat(story.lat)) &&
           !isNaN(parseFloat(story.lon))
             ? `${parseFloat(story.lat).toFixed(4)}, ${parseFloat(
                 story.lon
               ).toFixed(4)}`
             : "Lokasi tidak diketahui"
         }
       </span>
    </div>
    <a href="#/detail/${story.id}" aria-label="Gambar cerita oleh ${
      story.name || "Anonim"
    }">
      <img
        src="${story.photoUrl}"
        alt="Gambar cerita oleh ${story.name || "Anonim"}"
        class="gambar-kartu"
        loading="lazy" />
    </a>
    <div class="konten-bawah">
      <p class="deskripsi-kartu">
        ${
          story.description
            ? story.description.substring(0, 100) +
              (story.description.length > 100 ? "..." : "")
            : "Tidak ada deskripsi."
        }
      </p>

      <div class="wadah-tombol-kartu">
        <a href="#/detail/${story.id}" class="tombol-baca">
          Baca Selengkapnya <i class="fa-solid fa-angles-right" aria-hidden="true"></i>
        </a>
        <button class="tombol-bookmark-kartu" data-id="${
          story.id
        }" aria-label="Simpan bookmark">
          <i class="fa-regular fa-bookmark" aria-hidden="true"></i>
        </button>
      </div>
      </div>
  </article>
`;

const createStoriesListTemplate = () => `
  <section class="wadah-cerita">
    <h2>Jelajahi Cerita</h2>
    <p>
      Temukan berbagai kisah menarik yang dibagikan oleh pengguna lain dari berbagai lokasi,
      atau filter berdasarkan jarak dari lokasi Anda saat ini.
    </p>
  </section>

  <section class="filter-lokasi">
    <h3>Filter Berdasarkan Jarak</h3>
    <div id="filter-status" class="filter-status-message">Menampilkan semua cerita. Mendapatkan lokasi Anda...</div>
    <div class="filter-controls" style="display: none;">
      <label for="radius-slider">Radius: <span id="radius-value">5</span> km</label>
      <input type="range" id="radius-slider" min="1" max="100" value="5" step="1" aria-labelledby="radius-label">
      <span id="radius-label" class="visually-hidden">Pilih radius jarak filter dalam kilometer</span>
      <button id="apply-filter-button" class="tombol-aksi tombol-filter">Terapkan Filter</button>
      <button id="show-all-stories-button" class="tombol-aksi tombol-tampilkan-semua">Tampilkan Semua Cerita</button>
    </div>
    <small class="field-helper-text" style="display: block; margin-top: 10px; text-align: center; font-style: italic;">
      Untuk mengaktifkan filter lokasi, ubah nilai radius atau tekan tombol Terapkan Filter.
    </small>
  </section>

  <section class="filter-controls-extra">
    <div class="search-container">
      <label for="search-input" class="visually-hidden">Cari Cerita</label>
      <input type="search" id="search-input" placeholder="Cari berdasarkan nama atau deskripsi...">
      <i class="fa-solid fa-search" aria-hidden="true"></i>
    </div>
    <div class="sort-container">
      <label for="sort-select">Urutkan:</label>
      <select id="sort-select">
        <option value="newest">Terbaru</option>
        <option value="oldest">Terlama</option>
        <option value="name_asc">Nama (A-Z)</option>
        <option value="name_desc">Nama (Z-A)</option>
      </select>
    </div>
  </section>
  <section class="stories-layout">
      <div class="wadah-map-cerita">
         <div id="map-cerita" class="map-cerita"></div>
         <div id="map-loading-indicator" class="loading-indicator">Memuat peta...</div>
      </div>
      <div class="wadah-daftar-cerita">
         <div id="stories-list-content" class="list-cerita">
           <p class="loading-indicator">Memuat cerita...</p>
         </div>
         <div id="stories-loading-indicator" class="loading-indicator" style="display: none;">Memuat cerita...</div>
         <div id="stories-error-message" class="error-message" style="display: none;"></div>
          <div id="filter-empty-message" class="empty-message" style="display: none;">
           Tidak ada cerita ditemukan dalam radius yang dipilih.
         </div>
         <div id="pagination-controls" class="pagination-controls">
         </div>
      </div>
  </section>
`;

const createPaginationControlsTemplate = (
  currentPage,
  hasNextPage,
  isLoading
) => {
  const isFirstPage = currentPage === 1;
  const prevDisabled = isFirstPage || isLoading;
  const nextDisabled = !hasNextPage || isLoading;

  return `
    <button
      id="prev-page"
      class="tombol-aksi tombol-halaman"
      ${prevDisabled ? "disabled aria-disabled='true'" : ""}
      aria-label="Halaman Sebelumnya"
    >
      <i class="fa-solid fa-angles-left" aria-hidden="true"></i> Sebelumnya
    </button>
    <span class="halaman-sekarang" aria-live="polite" aria-atomic="true">
      Halaman ${currentPage}
    </span>
    <button
      id="next-page"
      class="tombol-aksi tombol-halaman"
      ${nextDisabled ? "disabled aria-disabled='true'" : ""}
      aria-label="Halaman Berikutnya"
    >
      Berikutnya <i class="fa-solid fa-angles-right" aria-hidden="true"></i>
    </button>
  `;
};

const createLoadingTemplate = () => `
  <div class="loading-indicator">
    <i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Loading...
  </div>
`;

const createErrorTemplate = (message) => `
  <div class="error-message">
    <i class="fas fa-exclamation-triangle" aria-hidden="true"></i> ${
      message || "Gagal memuat data."
    }
  </div>
`;

const createStoryDetailTemplate = (story) => {
  if (!story) {
    return createErrorTemplate("Data cerita tidak ditemukan.");
  }
  return `
    <section class="detail-cerita">
      <div class="gambar-utama-detail">
        <img src="${story.photoUrl}" alt="Gambar cerita: ${
          story.name || "Anonim"
        }" />
        <div class="overlay-teks-detail">
          <span class="nama-penulis-detail">${story.name || "Anonim"}</span>
          <span class="tanggal-post-detail">
            <i class="fa-regular fa-clock" aria-hidden="true"></i> ${showFormattedDate(
              story.createdAt
            )}
          </span>
        </div>
      </div>

      <div class="konten-detail-wrapper">
        <div class="info-cerita">
          <h2>Biodata Penulis</h2>
          <div class="info-cerita-list">
            <div class="info-cerita-item">
              <i class="fa-solid fa-user" aria-hidden="true"></i>
              <span>Penulis: ${story.name || "Anonim"}</span>
            </div>
            <div class="info-cerita-item">
              <i class="fa-solid fa-calendar-days" aria-hidden="true"></i>
              <span>Waktu: ${showFormattedDate(story.createdAt)}</span>
            </div>
            <div class="info-cerita-item">
              <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
              <span>Lokasi: ${
                story.lat !== null &&
                story.lon !== null &&
                !isNaN(parseFloat(story.lat)) &&
                !isNaN(parseFloat(story.lon))
                  ? `Lat: ${parseFloat(story.lat).toFixed(
                      4
                    )}, Long: ${parseFloat(story.lon).toFixed(4)}`
                  : "Lokasi tidak diketahui"
              }</span>
            </div>
          </div>
          
          </div>

        <div class="deskripsi-detail">
          <h2>Detail Cerita</h2>
          <p>${story.description || "Tidak ada deskripsi."}</p>
        </div>

        <div class="wadah-aksi-detail">
          <button id="bookmark-button" class="tombol-aksi" data-id="${
            story.id
          }">
            <i class="fa-regular fa-bookmark" aria-hidden="true"></i> Simpan Bookmark
          </button>
          <p class="teks-bantuan-bookmark">
            Simpan cerita ini untuk dibaca nanti secara offline melalui halaman Bookmarks.
          </p>
        </div>

        <div class="lokasi-cerita">
          <h2>Lokasi Cerita</h2>
          <div id="map-detail" class="map-detail"></div>
          <div id="map-detail-loading" class="loading-indicator">Memuat peta...</div>
        </div>
      </div>
    </section>
  `;
};

const createAddStoryFormTemplate = () => `
  <section class="wadah-tambah-cerita">
    <h2>Tulis Cerita Baru Anda</h2>
    <div id="loading-indicator" class="loading-indicator" style="display: none;">Mengirim cerita...</div>
    <div id="error-message" class="error-message" style="display: none;"></div>
    <div id="success-message" class="success-message" style="display: none;"></div>

    <form id="add-story-form">
      <div class="grup-form">
        <label for="story-description">Deskripsi Cerita <span class="required-star">*</span></label>
        <textarea
          id="story-description"
          name="description"
          rows="5" placeholder="Ceritakan kisahmu di sini..."
          required
          minlength="10"
        ></textarea>
        <div id="description-tooltip" class="password-tooltip" style="display: none;">
          <p class="tooltip-title">Deskripsi harus memenuhi:</p>
          <ul class="password-requirements">
            <li id="req-desc-not-empty" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Deskripsi tidak boleh kosong</span>
            </li>
            <li id="req-desc-length" class="requirement-item">
              <i class="fa-solid fa-circle-check"></i>
              <i class="fa-solid fa-circle-xmark"></i>
              <span>Minimal 10 karakter</span>
            </li>
          </ul>
        </div>
        <small id="description-error" class="field-error-message" style="display: none;"></small>
      </div>

       <div class="grup-form">
          <p class="form-group-label">Gambar Cerita <span class="required-star">*</span></p>
          <div class="image-input-container">
            <div id="image-preview-container" class="image-preview-container">
            </div>
            <div class="wadah-input-gambar">
             <input
               type="file"
               id="gambar-cerita"
               name="photo" accept="image/png, image/jpeg" style="display: none"
             />
             <label for="gambar-cerita" class="tombol-gambar" tabindex="0">
               <i class="fa-solid fa-upload" aria-hidden="true"></i> Upload Gambar
             </label>

             <button type="button" id="open-camera-button" class="tombol-gambar">
               <i class="fa-solid fa-camera" aria-hidden="true"></i> Buka Kamera
             </button>
           </div>
         </div>
         <small class="field-helper-text">Format: JPG/PNG, Maksimal 1MB</small>
         <small id="photo-error" class="field-error-message" style="display: none;"></small>

         <div id="wadah-camera" class="wadah-camera">
           <video id="camera-video" class="camera-video" autoplay playsinline>Browser tidak mendukung video.</video>
           <canvas id="camera-canvas" class="camera-canvas"></canvas>
           <div class="camera-controls">
              <label for="camera-select" class="visually-hidden">Pilih Kamera</label>
              <select id="camera-select" aria-label="Pilih Kamera"></select>
              <button type="button" id="camera-take-button" class="tombol-kirim">
                 <i class="fa-solid fa-circle-dot" aria-hidden="true"></i> Ambil Foto
              </button>
              <button type="button" id="close-camera-button" class="tombol-gambar">Tutup Kamera</button>
           </div>
         </div>
       </div>

      <div class="grup-form">
        <p class="form-group-label">Pilih Lokasi Cerita <span class="required-star">*</span></p>
         <div id="map-loading-indicator-add" class="loading-indicator">Memuat peta...</div>
        <div id="add-story-map"></div>
        <div class="map-coordinates">
           <label for="latitude-input" class="visually-hidden">Latitude</label>
           <input type="number" id="latitude-input" name="lat" placeholder="Latitude" readonly required step="any">
           <label for="longitude-input" class="visually-hidden">Longitude</label>
           <input type="number" id="longitude-input" name="lon" placeholder="Longitude" readonly required step="any">
        </div>
         <small class="field-helper-text">Klik pada peta atau geser marker untuk memilih lokasi.</small>
         <small id="location-error" class="field-error-message" style="display: none;"></small>
      </div>

      <button type="submit" class="tombol-kirim">Tambah Cerita</button>
    </form>
  </section>
`;

export {
  createHeaderTemplate,
  createNavBarTemplate,
  createFooterTemplate,
  createRegisterFormTemplate,
  createLoginFormTemplate,
  createStoryItemTemplate,
  createStoriesListTemplate,
  createStoryDetailTemplate,
  createAddStoryFormTemplate,
  createLoadingTemplate,
  createErrorTemplate,
  createPaginationControlsTemplate,
};
