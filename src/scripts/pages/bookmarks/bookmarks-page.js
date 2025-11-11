import DatabaseHelper from "../../utils/db";
import {
  createStoryItemTemplate,
  createLoadingTemplate,
  createErrorTemplate,
} from "../../templates";
import Swal from "sweetalert2";
import {
  calculateHaversineDistance,
  getCurrentPosition,
} from "../../utils/geolocation";
import Map from "../../utils/map";
import CONFIG from "../../config";
import L from "leaflet";

class BookmarksPage {
  #container = null;
  #searchElement = null;
  #sortElement = null;

  #filterStatusContainer = null;
  #filterControlsContainer = null;
  #radiusSlider = null;
  #radiusValueDisplay = null;
  #resetFilterButton = null;
  #showAllStoriesButton = null;
  #filterEmptyMessage = null;

  #userLocation = null;
  #filterRadius = 5;
  #isFilterActive = false;

  #map = null;
  #mapContainer = null;
  #mapLoadingIndicator = null;
  #storyMarkersGroup = null;
  #userLocationMarker = null;

  async render() {
    return `
      <section class="wadah-cerita">
        <h2>Cerita Tersimpan (Bookmarks)</h2>
        <p>Cerita yang Anda simpan akan muncul di sini dan dapat diakses kapanpun, bahkan saat offline.</p>
      </section>

      <section class="filter-lokasi" style="margin-top: 30px;">
        <h3>Filter Berdasarkan Jarak</h3>
        <div id="filter-status-bookmark" class="filter-status-message">Menampilkan semua bookmark. Mendapatkan lokasi Anda...</div>
        <div class="filter-controls" style="display: none;">
          <label for="radius-slider-bookmark">Radius: <span id="radius-value-bookmark">5</span> km</label>
          <input type="range" id="radius-slider-bookmark" min="1" max="100" value="5" step="1" aria-labelledby="radius-label-bookmark">
          <span id="radius-label-bookmark" class="visually-hidden">Pilih radius jarak filter dalam kilometer</span>
          <button id="reset-filter-button-bookmark" class="tombol-aksi tombol-reset">Terapkan Filter</button>
          <button id="show-all-stories-button-bookmark" class="tombol-aksi tombol-tampilkan-semua">Tampilkan Semua</button>
        </div>
      </section>
      
      <section class="filter-controls-extra" style="margin-top: 30px;">
        <div class="search-container">
          <label for="search-bookmark" class="visually-hidden">Cari Bookmark</label>
          <input type="search" id="search-bookmark" placeholder="Cari berdasarkan nama atau deskripsi...">
          <i class="fa-solid fa-search" aria-hidden="true"></i>
        </div>
        <div class="sort-container">
          <label for="sort-bookmark">Urutkan:</label>
          <select id="sort-bookmark">
            <option value="newest">Terbaru Disimpan</option>
            <option value="oldest">Terlama Disimpan</option>
            <option value="name_asc">Nama (A-Z)</option>
            <option value="name_desc">Nama (Z-A)</option>
          </select>
        </div>
      </section>

      <section class="stories-layout">
        <div class="wadah-map-cerita">
           <div id="map-bookmark" class="map-cerita"></div>
           <div id="map-loading-indicator-bookmark" class="loading-indicator">Memuat peta...</div>
        </div>
        <div class="wadah-daftar-cerita">
           <div id="bookmark-list-content" class="list-cerita">
             ${createLoadingTemplate()}
           </div>
           <div id="bookmark-empty-message" class="empty-message" style="display: none;">
             Anda belum menyimpan bookmark.
           </div>
           <div id="bookmark-error-message" class="error-message" style="display: none;"></div>
        </div>
      </section>
    `;
  }

  async afterRender() {
    this.#container = document.getElementById("bookmark-list-content");
    this.#searchElement = document.getElementById("search-bookmark");
    this.#sortElement = document.getElementById("sort-bookmark");

    this.#filterStatusContainer = document.getElementById(
      "filter-status-bookmark"
    );
    this.#filterControlsContainer = document.querySelector(
      ".filter-lokasi .filter-controls"
    );
    this.#radiusSlider = document.getElementById("radius-slider-bookmark");
    this.#radiusValueDisplay = document.getElementById("radius-value-bookmark");
    this.#resetFilterButton = document.getElementById(
      "reset-filter-button-bookmark"
    );
    this.#showAllStoriesButton = document.getElementById(
      "show-all-stories-button-bookmark"
    );
    this.#filterEmptyMessage = document.getElementById(
      "bookmark-empty-message"
    );

    this.#mapContainer = document.getElementById("map-bookmark");
    this.#mapLoadingIndicator = document.getElementById(
      "map-loading-indicator-bookmark"
    );

    const mapInitialized = await this.#initializeMap();
    if (!mapInitialized) {
      this._showError(
        "Gagal memuat peta. Fitur filter lokasi mungkin tidak berfungsi."
      );
      this.#showFilterError("Gagal memuat peta, filter dinonaktifkan.");
    }

    this.#setupFilterListeners();

    this.#searchElement.addEventListener("input", () => this._renderList());
    this.#sortElement.addEventListener("change", () => this._renderList());

    window.addEventListener("bookmark-updated", this._handleBookmarkUpdated);

    try {
      await this.#initializeLocationFilter();
      this._renderList();
    } catch (error) {
      this._showError(error.message);
    }
  }

  async #initializeMap() {
    try {
      this.#map = new Map("map-bookmark", { zoom: 5 });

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

      this.#storyMarkersGroup = L.layerGroup();
      this.#map.addOverlayGroup("Bookmarks", this.#storyMarkersGroup, true);

      this.#mapLoadingIndicator.style.display = "none";
      return true;
    } catch (error) {
      if (this.#mapContainer) {
        this.#mapContainer.innerHTML =
          createErrorTemplate("Gagal memuat peta.");
      }
      if (this.#mapLoadingIndicator) {
        this.#mapLoadingIndicator.style.display = "none";
      }
      return false;
    }
  }

  async #initializeLocationFilter() {
    try {
      const position = await getCurrentPosition({
        timeout: 10000,
        enableHighAccuracy: true,
      });
      this.#userLocation = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      this.#showFilterControls();
    } catch (error) {
      this.#userLocation = null;
      this.#isFilterActive = false;
      this.#showFilterError(
        "Gagal mendapatkan lokasi. Filter jarak dinonaktifkan."
      );
    }
  }

  #setupFilterListeners() {
    this.#radiusSlider.addEventListener("input", (event) => {
      this.#radiusValueDisplay.textContent = event.target.value;
    });

    this.#radiusSlider.addEventListener("change", (event) => {
      this.#filterRadius = parseInt(event.target.value, 10);
      this.#isFilterActive = true;
      this._renderList();
    });

    this.#resetFilterButton.addEventListener("click", () => {
      this.#filterRadius = 5;
      this.#radiusSlider.value = 5;
      this.#radiusValueDisplay.textContent = 5;
      this.#isFilterActive = true;
      this._renderList();
    });

    this.#showAllStoriesButton.addEventListener("click", () => {
      this.#isFilterActive = false;
      this._renderList();
    });
  }

  #showFilterControls() {
    this.#filterStatusContainer.style.display = "none";
    this.#filterControlsContainer.style.display = "flex";
    this.#radiusSlider.value = this.#filterRadius;
    this.#radiusValueDisplay.textContent = this.#filterRadius;
  }

  #showFilterError(message) {
    this.#filterStatusContainer.textContent = message;
    this.#filterStatusContainer.style.display = "block";
    this.#filterControlsContainer.style.display = "none";
  }

  _handleBookmarkUpdated = () => {
    this._renderList();
  };

  _renderList = async () => {
    this.#filterEmptyMessage.style.display = "none";
    document.getElementById("bookmark-error-message").style.display = "none";
    this.#container.innerHTML = createLoadingTemplate();

    try {
      let stories = await DatabaseHelper.getAllBookmarks();
      const query = this.#searchElement.value.toLowerCase();
      const sort = this.#sortElement.value;

      if (this.#isFilterActive && this.#userLocation) {
        stories = stories.filter((story) => {
          const lat = parseFloat(story.lat);
          const lon = parseFloat(story.lon);

          if (isNaN(lat) || isNaN(lon)) return false;

          const distance = calculateHaversineDistance(
            this.#userLocation.latitude,
            this.#userLocation.longitude,
            lat,
            lon
          );
          return distance <= this.#filterRadius;
        });
      }

      if (query) {
        stories = stories.filter(
          (story) =>
            story.name.toLowerCase().includes(query) ||
            story.description.toLowerCase().includes(query)
        );
      }

      stories.sort((a, b) => {
        switch (sort) {
          case "oldest":
            return new Date(a.createdAt) - new Date(b.createdAt);
          case "name_asc":
            return a.name.localeCompare(b.name);
          case "name_desc":
            return b.name.localeCompare(a.name);
          case "newest":
          default:
            return new Date(b.createdAt) - new Date(a.createdAt);
        }
      });

      if (stories.length === 0) {
        this._showEmpty();
        this.#updateMapMarkers([]);
        return;
      }

      this.#container.innerHTML = "";
      const storiesForMap = [];

      for (const story of stories) {
        const lat = parseFloat(story.lat);
        const lon = parseFloat(story.lon);

        if (!isNaN(lat) && !isNaN(lon)) {
          storiesForMap.push(story);
        }

        const storyElement = document.createElement("article");
        storyElement.className = "kartu-cerita";
        storyElement.dataset.storyId = story.id;
        storyElement.dataset.lat = lat;
        storyElement.dataset.lon = lon;
        storyElement.innerHTML = createStoryItemTemplate(story);

        const bookmarkButton = storyElement.querySelector(
          ".tombol-bookmark-kartu"
        );
        if (bookmarkButton) {
          bookmarkButton.remove();
        }

        const buttonWrapper = storyElement.querySelector(".wadah-tombol-kartu");

        if (buttonWrapper) {
          const deleteButton = document.createElement("button");
          deleteButton.className =
            "tombol-bookmark-kartu tombol-hapus-bookmark";
          deleteButton.dataset.id = story.id;
          deleteButton.innerHTML =
            '<i class="fa-solid fa-trash" aria-hidden="true"></i>';
          deleteButton.setAttribute("aria-label", "Hapus bookmark");

          deleteButton.style.backgroundColor = "#d8000c";
          deleteButton.style.borderColor = "#d8000c";
          deleteButton.style.color = "white";

          buttonWrapper.appendChild(deleteButton);
        }

        this.#container.appendChild(storyElement);
      }

      this._attachDeleteListeners();
      this.#attachListClickListeners();
      this.#updateMapMarkers(storiesForMap);
    } catch (error) {
      this._showError(error.message);
    }
  };

  #updateMapMarkers(storiesWithLocation) {
    if (!this.#map || !this.#storyMarkersGroup) return;

    this.#storyMarkersGroup.clearLayers();

    if (this.#userLocationMarker) {
      this.#map.getLeafletInstance().removeLayer(this.#userLocationMarker);
      this.#userLocationMarker = null;
    }

    if (this.#isFilterActive && this.#userLocation) {
      const userCoords = [
        this.#userLocation.latitude,
        this.#userLocation.longitude,
      ];
      const radiusInMeters = this.#filterRadius * 1000;

      this.#userLocationMarker = L.circle(userCoords, {
        color: "blue",
        fillColor: "#30f",
        fillOpacity: 0.2,
        radius: radiusInMeters,
      }).addTo(this.#map.getLeafletInstance());

      const marker = L.marker(userCoords, {
        icon: L.divIcon({
          className: "user-location-marker",
          html: '<i class="fa-solid fa-crosshairs"></i>',
          iconSize: [20, 20],
        }),
      }).addTo(this.#map.getLeafletInstance());
      marker.bindPopup("Lokasi Anda").openPopup();

      let bounds = this.#userLocationMarker.getBounds();
      if (storiesWithLocation.length > 0) {
        storiesWithLocation.forEach((story) => {
          const lat = parseFloat(story.lat);
          const lon = parseFloat(story.lon);
          const marker = L.marker([lat, lon], { title: story.name });
          marker.bindPopup(
            `<div class="story-popup"><b>${
              story.name
            }</b><br>${story.description.substring(
              0,
              50
            )}...<br><a href="#/detail/${story.id}">Lihat Detail</a></div>`
          );
          marker.addTo(this.#storyMarkersGroup);
          marker.storyId = story.id;
          bounds.extend([lat, lon]);
        });
      }
      if (bounds && bounds.isValid()) {
        this.#map.fitBounds(bounds.pad(0.1));
      } else {
        this.#map.setView(userCoords, 13);
      }
    } else {
      const markers = [];
      storiesWithLocation.forEach((story) => {
        const lat = parseFloat(story.lat);
        const lon = parseFloat(story.lon);
        const marker = L.marker([lat, lon], { title: story.name });
        marker.bindPopup(
          `<div class="story-popup"><b>${
            story.name
          }</b><br>${story.description.substring(
            0,
            50
          )}...<br><a href="#/detail/${story.id}">Lihat Detail</a></div>`
        );
        marker.addTo(this.#storyMarkersGroup);
        markers.push(marker);
        marker.storyId = story.id;
      });

      if (markers.length > 0) {
        try {
          const groupBounds = this.#storyMarkersGroup.getBounds();
          if (groupBounds && groupBounds.isValid()) {
            this.#map.fitBounds(groupBounds.pad(0.1));
          }
        } catch (error) {
          console.warn("Could not fit bounds:", error);
        }
      } else if (this.#userLocation) {
        this.#map.setView(
          [this.#userLocation.latitude, this.#userLocation.longitude],
          10
        );
      }
    }
  }

  #attachListClickListeners() {
    this.#container.querySelectorAll(".kartu-cerita").forEach((card) => {
      card.addEventListener("click", (event) => {
        if (
          event.target.closest(".tombol-baca") ||
          event.target.closest(".tombol-hapus-bookmark")
        ) {
          return;
        }
        event.preventDefault();
        const storyId = card.dataset.storyId;
        const lat = parseFloat(card.dataset.lat);
        const lon = parseFloat(card.dataset.lon);

        if (this.#map && !isNaN(lat) && !isNaN(lon)) {
          let targetMarker = null;
          if (this.#storyMarkersGroup) {
            this.#storyMarkersGroup.eachLayer((layer) => {
              if (layer instanceof L.Marker && layer.storyId === storyId) {
                targetMarker = layer;
              }
            });
          }
          if (targetMarker) {
            this.#map.flyTo([lat, lon], 15);
            targetMarker.openPopup();
          } else {
            this.#map.flyTo([lat, lon], 15);
          }
        } else {
          window.location.hash = `#/detail/${storyId}`;
        }
      });
    });
  }

  _attachDeleteListeners() {
    this.#container
      .querySelectorAll(".tombol-hapus-bookmark")
      .forEach((button) => {
        button.addEventListener("click", async (event) => {
          event.preventDefault();
          event.stopPropagation();
          const storyId = event.target.closest("button").dataset.id;

          const result = await Swal.fire({
            title: "Hapus Bookmark?",
            text: "Anda yakin ingin menghapus cerita ini dari bookmark?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Ya, hapus!",
            cancelButtonText: "Batal",
          });

          if (result.isConfirmed) {
            await DatabaseHelper.deleteBookmark(storyId);

            // --- AWAL PERBAIKAN ---
            Swal.fire({
              title: "Terhapus!",
              text: "Cerita telah dihapus dari bookmark.",
              icon: "success",
              timer: 1500, // Tambahkan timer
              showConfirmButton: false, // Hilangkan tombol OK
            });
            // --- AKHIR PERBAIKAN ---

            await this._renderList();
          }
        });
      });
  }

  _showError(message) {
    this.#container.innerHTML = "";
    const errorContainer = document.getElementById("bookmark-error-message");
    errorContainer.innerHTML = createErrorTemplate(message);
    errorContainer.style.display = "block";
  }

  _showEmpty() {
    this.#container.innerHTML = "";
    const emptyMsg = document.getElementById("bookmark-empty-message");
    if (
      this.#isFilterActive ||
      (this.#searchElement && this.#searchElement.value.length > 0)
    ) {
      emptyMsg.textContent =
        "Tidak ada bookmark yang cocok dengan filter Anda.";
    } else {
      emptyMsg.textContent = "Anda belum menyimpan bookmark.";
    }
    emptyMsg.style.display = "block";
  }

  destroy() {
    window.removeEventListener("bookmark-updated", this._handleBookmarkUpdated);
    if (this.#map) {
      this.#map.destroy();
      this.#map = null;
      this.#storyMarkersGroup = null;
    }
  }
}

export default BookmarksPage;
