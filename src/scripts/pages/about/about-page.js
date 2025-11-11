class AboutPage {
  async render() {
    return `
      <section class="wadah-about">
        <h2>About LiterNia</h2>
        <p>
          LiterNia adalah platform digital yang didedikasikan untuk para penulis
          dan pembaca di seluruh Indonesia. Kami percaya bahwa setiap orang
          memiliki cerita yang layak untuk dibagikan dan didengar.
        </p>
        <p>
          Misi kami adalah menyediakan ruang yang aman, nyaman, dan inspiratif
          bagi siapa saja untuk mengekspresikan kreativitas mereka melalui
          tulisan. Baik itu fiksi, non-fiksi, puisi, atau sekadar catatan
          harian, LiterNia adalah rumah bagi kisah Anda.
        </p>
      </section>
    `;
  }

  async afterRender() {
    console.log("AboutPage rendered");
  }
}

export default AboutPage;
