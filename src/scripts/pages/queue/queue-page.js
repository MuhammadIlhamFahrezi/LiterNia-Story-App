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

class QueuePage {
  #stories = [];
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
        <h2>Antrian Upload (Offline)</h2>
        <p>Cerita yang Anda buat saat offline akan muncul di sini. Cerita akan di-upload secara otomatis saat koneksi Anda kembali pulih.</p>
      </section>

      <section class="filter-lokasi" style="margin-top: 30px;">
        <h3>Filter Berdasarkan Jarak</h3>
        <div id="filter-status-queue" class="filter-status-message">Menampilkan semua cerita di antrian. Mendapatkan lokasi Anda...</div>
        <div class="filter-controls" style="display: none;">
          <label for="radius-slider-queue">Radius: <span id="radius-value-queue">5</span> km</label>
          <input type="range" id="radius-slider-queue" min="1" max="100" value="5" step="1" aria-labelledby="radius-label-queue">
          <span id="radius-label-queue" class="visually-hidden">Pilih radius jarak filter dalam kilometer</span>
          <button id="apply-filter-button-queue" class="tombol-aksi tombol-filter">Terapkan Filter</button>
          <button id="show-all-stories-button-queue" class="tombol-aksi tombol-tampilkan-semua">Tampilkan Semua</button>
        </div>
        <small class="field-helper-text" style="display: block; margin-top: 10px; text-align: center; font-style: italic;">
          Untuk mengaktifkan filter lokasi, ubah nilai radius atau tekan tombol Terapkan Filter.
        </small>
      </section>
      
      <section class="filter-controls-extra" style="margin-top: 30px;">
        <div class="search-container">
          <label for="search-queue" class="visually-hidden">Cari Antrian</label>
          <input type="search" id="search-queue" placeholder="Cari berdasarkan deskripsi...">
          <i class="fa-solid fa-search" aria-hidden="true"></i>
        </div>
        <div class="sort-container">
          <label for="sort-queue">Urutkan:</label>
          <select id="sort-queue">
            <option value="newest">Baru ke Lama</option>
            <option value="oldest">Lama ke Baru</option>
          </select>
        </div>
      </section>

      <section class="stories-layout">
        <div class="wadah-map-cerita">
           <div id="map-queue" class="map-cerita"></div>
           <div id="map-loading-indicator-queue" class="loading-indicator">Memuat peta...</div>
        </div>
        <div class="wadah-daftar-cerita">
           <div id="queue-list-content" class="list-cerita">
             ${createLoadingTemplate()}
           </div>
           <div id="queue-empty-message" class="empty-message" style="display: none;">
             Tidak ada cerita dalam antrian.
           </div>
           <div id="queue-error-message" class="error-message" style="display: none;"></div>
        </div>
      </section>
    `;
  }

  async afterRender() {
    this.#container = document.getElementById("queue-list-content");
    this.#searchElement = document.getElementById("search-queue");
    this.#sortElement = document.getElementById("sort-queue");

    this.#filterStatusContainer = document.getElementById(
      "filter-status-queue"
    );
    this.#filterControlsContainer = document.querySelector(
      ".filter-lokasi .filter-controls"
    );
    this.#radiusSlider = document.getElementById("radius-slider-queue");
    this.#radiusValueDisplay = document.getElementById("radius-value-queue");
    this.#resetFilterButton = document.getElementById(
      "apply-filter-button-queue"
    );
    this.#showAllStoriesButton = document.getElementById(
      "show-all-stories-button-queue"
    );
    this.#filterEmptyMessage = document.getElementById("queue-empty-message");

    this.#mapContainer = document.getElementById("map-queue");
    this.#mapLoadingIndicator = document.getElementById(
      "map-loading-indicator-queue"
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

    window.addEventListener("queue-updated", this._handleQueueUpdated);

    try {
      await this.#initializeLocationFilter();
      this._renderList();
    } catch (error) {
      this._showError(error.message);
    }
  }

  async #initializeMap() {
    try {
      this.#map = new Map("map-queue", { zoom: 5 });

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
      this.#map.addOverlayGroup("Antrian", this.#storyMarkersGroup, true);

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

  _handleQueueUpdated = () => {
    this._renderList();
  };

  async #generateImageURL(blob) {
    return new Promise((resolve) => {
      if (!blob || !(blob instanceof Blob)) {
        resolve("./images/logo-liternia.png");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  }

  _renderList = async () => {
    this.#filterEmptyMessage.style.display = "none";
    document.getElementById("queue-error-message").style.display = "none";
    this.#container.innerHTML = createLoadingTemplate();

    try {
      let stories = await DatabaseHelper.getAllQueuedStories();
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
        stories = stories.filter((story) =>
          story.description.toLowerCase().includes(query)
        );
      }

      stories.sort((a, b) => {
        const timeA = parseInt(a.id.split("_")[1], 10);
        const timeB = parseInt(b.id.split("_")[1], 10);
        return sort === "newest" ? timeB - timeA : timeA - timeB;
      });

      if (stories.length === 0) {
        this._showEmpty();
        this.#updateMapMarkers([]);
        return;
      }

      this.#container.innerHTML = "";

      const storiesForMap = [];

      for (const story of stories) {
        const imageUrl = await this.#generateImageURL(story.photo);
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
        storyElement.innerHTML = `
          <div class="info-penulis">
            <span class="nama-penulis" style="font-size: 1.2rem; color: #777;">Menunggu Upload...</span>
            <span class="tanggal-post">
              <i class="fa-regular fa-clock" aria-hidden="true"></i>
              Dibuat: ${new Date(
                parseInt(story.id.split("_")[1], 10)
              ).toLocaleString()}
            </span>
          </div>
          <a href="#" aria-label="Gambar cerita di antrian">
             <img src="${imageUrl}" alt="Pratinjau gambar cerita" class="gambar-kartu" loading="lazy" />
          </a>
          <div class="konten-bawah">
            <p class="deskripsi-kartu" style="-webkit-line-clamp: 5;">
              ${story.description}
            </p>
            <button class="tombol-baca tombol-hapus-antrian" data-id="${
              story.id
            }" style="background-color: #d8000c; border-color: #d8000c;">
              <i class="fa-solid fa-trash" aria-hidden="true"></i> Hapus dari Antrian
            </button>
          </div>
        `;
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
          const marker = L.marker([lat, lon], { title: "Cerita di antrian" });
          marker.bindPopup(
            `<div class="story-popup"><b>Cerita di Antrian</b><br>${story.description.substring(
              0,
              50
            )}...</div>`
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
        const marker = L.marker([lat, lon], { title: "Cerita di antrian" });
        marker.bindPopup(
          `<div class="story-popup"><b>Cerita di Antrian</b><br>${story.description.substring(
            0,
            50
          )}...</div>`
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
        if (event.target.closest(".tombol-hapus-antrian")) {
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
        }
      });
    });
  }

  _attachDeleteListeners() {
    this.#container
      .querySelectorAll(".tombol-hapus-antrian")
      .forEach((button) => {
        button.addEventListener("click", async (event) => {
          event.preventDefault();
          event.stopPropagation();
          const storyId = event.target.closest("button").dataset.id;

          const result = await Swal.fire({
            title: "Anda yakin?",
            text: "Cerita ini akan dihapus dari antrian dan tidak akan di-upload.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Ya, hapus!",
            cancelButtonText: "Batal",
          });

          if (result.isConfirmed) {
            await DatabaseHelper.deleteQueuedStory(storyId);
            Swal.fire(
              "Terhapus!",
              "Cerita telah dihapus dari antrian.",
              "success"
            );
            this._renderList();
          }
        });
      });
  }

  _showError(message) {
    this.#container.innerHTML = "";
    const errorContainer = document.getElementById("queue-error-message");
    errorContainer.innerHTML = createErrorTemplate(message);
    errorContainer.style.display = "block";
  }

  _showEmpty() {
    this.#container.innerHTML = "";
    const emptyMsg = document.getElementById("queue-empty-message");
    if (this.#isFilterActive || this.#searchElement.value.length > 0) {
      emptyMsg.textContent =
        "Tidak ada cerita di antrian yang cocok dengan filter Anda.";
    } else {
      emptyMsg.textContent = "Tidak ada cerita dalam antrian.";
    }
    emptyMsg.style.display = "block";
  }

  destroy() {
    window.removeEventListener("queue-updated", this._handleQueueUpdated);
    if (this.#map) {
      this.#map.destroy();
      this.#map = null;
      this.#storyMarkersGroup = null;
    }
  }
}

export default QueuePage;
