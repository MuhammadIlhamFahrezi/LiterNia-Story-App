import Auth from "../../utils/auth";

class HomePage {
  async render() {
    const isLoggedIn = Auth.isLoggedIn();
    const actionButtons = isLoggedIn
      ? `<a href="#/stories" class="tombol-aksi"><i class="fa-solid fa-book-open" aria-hidden="true"></i> Lihat Cerita</a>
         <a href="#/add" class="tombol-aksi"><i class="fa-solid fa-pen-to-square" aria-hidden="true"></i> Tambah Cerita</a>`
      : `<a href="#/register" class="tombol-aksi"><i class="fa-solid fa-user-plus" aria-hidden="true"></i> Register</a>
         <a href="#/login" class="tombol-aksi"><i class="fa-solid fa-right-to-bracket" aria-hidden="true"></i> Login</a>`;

    return `
      <section class="gambar-penuh-selamat-datang">
        <img src="./images/nav-back.jpg" alt="Selamat Datang di LiterNia" />
        <div class="teks-gambar-selamat-datang">
          <h2>Selamat Datang di LiterNia</h2>
        </div>
        <section class="kotak-aksi">
          ${actionButtons}
          <a href="#/about" class="tombol-aksi"><i class="fa-solid fa-circle-info" aria-hidden="true"></i> Tentang</a>
        </section>
      </section>
    `;
  }

  async afterRender() {
    console.log("HomePage rendered");
  }
}

export default HomePage;
