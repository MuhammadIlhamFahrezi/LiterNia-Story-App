import {
  createStoryDetailTemplate,
  createLoadingTemplate,
  createErrorTemplate,
} from "../../templates";
import DetailPresenter from "./detail-presenter";
import Map from "../../utils/map";
import L from "leaflet";
import CONFIG from "../../config";
import DatabaseHelper from "../../utils/db";
import Swal from "sweetalert2";

class DetailPage {
  #presenter = null;
  #storyId = null;
  #map = null;
  #mainContentContainer = null;
  #mapContainer = null;
  #mapLoadingIndicator = null;

  #bookmarkButton = null;
  #currentStory = null;

  constructor(params) {
    this.#storyId = params?.id;
    this.#mainContentContainer = document.querySelector("#main-content");
  }

  async render() {
    return createLoadingTemplate();
  }

  async afterRender() {
    if (!this.#storyId) {
      this.#mainContentContainer.innerHTML = createErrorTemplate(
        "ID Cerita tidak valid."
      );
      return;
    }

    this.#presenter = new DetailPresenter({
      view: this,
      params: { id: this.#storyId },
    });
  }

  displayStoryDetail(story) {
    if (!this.#mainContentContainer) return;
    this.#mainContentContainer.innerHTML = createStoryDetailTemplate(story);

    this.#currentStory = story;

    this.#mapContainer = document.querySelector(".lokasi-cerita .map-detail");
    this.#mapLoadingIndicator = document.querySelector(
      ".lokasi-cerita #map-detail-loading"
    );
    this.#bookmarkButton = document.getElementById("bookmark-button");

    this.#bookmarkButton.addEventListener("click", this.#handleBookmarkClick);
    this.#checkBookmarkStatus(story.id);

    if (
      this.#mapContainer &&
      story &&
      story.lat !== null &&
      story.lon !== null
    ) {
      this.#initializeDetailMap(story);
    } else if (this.#mapLoadingIndicator) {
      this.#mapLoadingIndicator.innerText = "Lokasi tidak tersedia.";
    }
  }

  async #checkBookmarkStatus(id) {
    const story = await DatabaseHelper.getBookmarkById(id);
    this.#updateBookmarkButton(!!story);
  }

  #handleBookmarkClick = async () => {
    if (!this.#currentStory) return;

    const id = this.#currentStory.id;
    const storyInDB = await DatabaseHelper.getBookmarkById(id);

    if (storyInDB) {
      await DatabaseHelper.deleteBookmark(id);
      this.#updateBookmarkButton(false);
      Swal.fire({
        icon: "success",
        title: "Bookmark Dihapus",
        text: "Cerita telah dihapus dari daftar bookmark Anda.",
        timer: 1500,
        showConfirmButton: false,
      });
    } else {
      await DatabaseHelper.addBookmark(this.#currentStory);
      this.#updateBookmarkButton(true);
      Swal.fire({
        icon: "success",
        title: "Berhasil",
        text: "Anda telah menyimpan cerita!",
        timer: 1500,
        showConfirmButton: false,
      });
    }
  };

  #updateBookmarkButton(isBookmarked) {
    if (!this.#bookmarkButton) return;
    if (isBookmarked) {
      this.#bookmarkButton.innerHTML =
        '<i class="fa-solid fa-bookmark" aria-hidden="true"></i> Hapus Bookmark';
      this.#bookmarkButton.style.backgroundColor = "var(--warna-utama)";
      this.#bookmarkButton.style.borderColor = "var(--warna-utama)";
      this.#bookmarkButton.style.color = "var(--teks-putih)";
    } else {
      this.#bookmarkButton.innerHTML =
        '<i class="fa-regular fa-bookmark" aria-hidden="true"></i> Simpan Bookmark';
      this.#bookmarkButton.style.backgroundColor = "";
      this.#bookmarkButton.style.borderColor = "";
      this.#bookmarkButton.style.color = "";
    }
  }

  #initializeDetailMap(story) {
    const lat = parseFloat(story.lat);
    const lon = parseFloat(story.lon);

    if (isNaN(lat) || isNaN(lon)) {
      this.#mapLoadingIndicator.innerText = "Koordinat lokasi tidak valid.";
      return;
    }

    try {
      this.#map = new Map("map-detail", { center: [lat, lon], zoom: 16 });

      this.#map.addTileLayer(
        "MapTiler Streets",
        `https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=${CONFIG.MAP_API_KEY}`,
        {
          attribution:
            '&copy; <a href="https://www.maptiler.com/copyright/">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> contributors',
          maxZoom: 19,
        },
        true
      );

      this.#map.addTileLayer(
        "OpenStreetMap",
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }
      );

      this.#map.addTileLayer(
        "ESRI Satellite",
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
          attribution: "Tiles &copy; Esri",
        }
      );

      this.#map.addMarker(
        [lat, lon],
        { title: story.name || "Lokasi Cerita" },
        story.name || "Lokasi Cerita"
      );
      this.#mapLoadingIndicator.style.display = "none";
    } catch (error) {
      if (this.#mapContainer) {
        this.#mapContainer.innerHTML = createErrorTemplate(
          "Gagal memuat peta lokasi."
        );
      }
      this.#mapLoadingIndicator.style.display = "none";
    }
  }

  showLoading() {
    if (this.#mainContentContainer) {
      this.#mainContentContainer.innerHTML = createLoadingTemplate();
    }
  }

  hideLoading() {}

  showError(message) {
    if (!this.#mainContentContainer) return;
    this.#mainContentContainer.innerHTML = createErrorTemplate(message);
  }

  async destroy() {
    if (this.#map) {
      this.#map.destroy();
      this.#map = null;
    }
    if (this.#bookmarkButton) {
      this.#bookmarkButton.removeEventListener(
        "click",
        this.#handleBookmarkClick
      );
    }
  }
}

export default DetailPage;
