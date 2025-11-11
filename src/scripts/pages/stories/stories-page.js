import {
  createStoriesListTemplate,
  createStoryItemTemplate,
  createErrorTemplate,
  createPaginationControlsTemplate,
} from "../../templates";
import StoriesPresenter from "./stories-presenter";
import Map from "../../utils/map";
import CONFIG from "../../config";
import L from "leaflet";
import DatabaseHelper from "../../utils/db";
import Swal from "sweetalert2";

class StoriesPage {
  #presenter = null;
  #map = null;
  #storiesListContainer = null;
  #mapContainer = null;
  #mapLoadingIndicator = null;
  #storiesLoadingIndicator = null;
  #storiesErrorContainer = null;
  #storyMarkersGroup = null;
  #paginationContainer = null;

  #currentPage = 1;
  #hasMorePages = true;
  #isLoadingPage = false;

  #filterStatusContainer = null;
  #filterControlsContainer = null;
  #radiusSlider = null;
  #radiusValueDisplay = null;
  #resetFilterButton = null;
  #showAllStoriesButton = null;
  #filterEmptyMessage = null;
  #userLocationMarker = null;

  #searchInput = null;
  #sortSelect = null;

  async render() {
    return createStoriesListTemplate();
  }

  async afterRender() {
    this.#storiesListContainer = document.getElementById(
      "stories-list-content"
    );
    this.#mapContainer = document.getElementById("map-cerita");
    this.#mapLoadingIndicator = document.getElementById(
      "map-loading-indicator"
    );
    this.#storiesLoadingIndicator = document.getElementById(
      "stories-loading-indicator"
    );
    this.#storiesErrorContainer = document.getElementById(
      "stories-error-message"
    );
    this.#paginationContainer = document.getElementById("pagination-controls");
    this.#filterStatusContainer = document.getElementById("filter-status");
    this.#filterControlsContainer = document.querySelector(".filter-controls");
    this.#radiusSlider = document.getElementById("radius-slider");
    this.#radiusValueDisplay = document.getElementById("radius-value");
    this.#resetFilterButton = document.getElementById("apply-filter-button");
    this.#showAllStoriesButton = document.getElementById(
      "show-all-stories-button"
    );
    this.#filterEmptyMessage = document.getElementById("filter-empty-message");

    this.#searchInput = document.getElementById("search-input");
    this.#sortSelect = document.getElementById("sort-select");

    const mapInitializedSuccessfully = await this.#initializeMap();

    window.addEventListener("bookmark-updated", this.#checkAllBookmarkStatus);

    if (mapInitializedSuccessfully) {
      this.#presenter = new StoriesPresenter({ view: this });
      this.#setupFilterListeners();
      this.#renderPagination();
    } else {
      this.showErrorStories(
        "Gagal memuat peta. Cerita tidak dapat ditampilkan."
      );
      this.hideLoadingStories();
      this.updatePaginationState(1, false, false);
      this.showFilterError("Peta gagal dimuat, filter lokasi dinonaktifkan.");
    }
  }

  async #initializeMap() {
    try {
      this.#map = new Map("map-cerita", { zoom: 5 });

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

      this.#storyMarkersGroup = L.featureGroup();
      this.#map.addOverlayGroup("Stories", this.#storyMarkersGroup, true);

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

  #setupFilterListeners() {
    this.#radiusSlider.addEventListener("input", (event) => {
      this.#radiusValueDisplay.textContent = event.target.value;
    });

    this.#radiusSlider.addEventListener("change", (event) => {
      const radius = parseInt(event.target.value, 10);
      this.#presenter.setFilterRadius(radius);
    });

    this.#resetFilterButton.addEventListener("click", () => {
      this.#presenter.resetFilter();
    });

    this.#showAllStoriesButton.addEventListener("click", () => {
      this.#presenter.showAllStories();
      this.#searchInput.value = "";
      this.#sortSelect.value = "newest";
    });

    this.#searchInput.addEventListener("search", (event) => {
      this.#presenter.setSearchQuery(event.target.value);
    });

    this.#sortSelect.addEventListener("change", (event) => {
      this.#presenter.setSortCriteria(event.target.value);
    });
  }

  showFilterLoading() {
    if (this.#filterStatusContainer) {
      this.#filterStatusContainer.textContent =
        "Menampilkan semua cerita. Mendapatkan lokasi Anda...";
      this.#filterStatusContainer.style.display = "block";
    }
    if (this.#filterControlsContainer) {
      this.#filterControlsContainer.style.display = "none";
    }
  }

  showFilterControls(radius) {
    if (this.#filterStatusContainer) {
      this.#filterStatusContainer.style.display = "none";
    }
    if (this.#filterControlsContainer) {
      this.#filterControlsContainer.style.display = "flex";
      this.#radiusSlider.value = radius;
      this.#radiusValueDisplay.textContent = radius;
    }
  }

  showFilterError(message) {
    if (this.#filterStatusContainer) {
      this.#filterStatusContainer.textContent = message;
      this.#filterStatusContainer.style.display = "block";
    }
    if (this.#filterControlsContainer) {
      this.#filterControlsContainer.style.display = "none";
    }
  }

  hideFilterControls() {
    if (this.#filterStatusContainer) {
      this.#filterStatusContainer.textContent = "Filter lokasi dinonaktifkan.";
      this.#filterStatusContainer.style.display = "block";
    }
    if (this.#filterControlsContainer) {
      this.#filterControlsContainer.style.display = "none";
    }
  }

  tampilkanDaftarCerita(filteredStories, filteredStoriesWithLocation) {
    if (!this.#storiesListContainer) return;

    this.#filterEmptyMessage.style.display = "none";

    if (filteredStories.length > 0) {
      this.#storiesListContainer.innerHTML = filteredStories
        .map(createStoryItemTemplate)
        .join("");
      this.#attachListClickListeners();
      this.#attachBookmarkListeners();
      this.#checkAllBookmarkStatus();
    } else if (this.#presenter?.isFilterActive()) {
      this.#storiesListContainer.innerHTML = "";
      this.showEmptyRadiusMessage(true);
    } else if (this.#currentPage === 1) {
      this.showEmptyStories();
    } else {
      this.#storiesListContainer.innerHTML =
        '<p class="empty-message">Tidak ada cerita lagi untuk ditampilkan.</p>';
    }

    if (this.#map && this.#storyMarkersGroup) {
      this.#storyMarkersGroup.clearLayers();

      const userLocation = this.#presenter?.getUserLocation();
      if (this.#userLocationMarker) {
        this.#map.getLeafletInstance().removeLayer(this.#userLocationMarker);
        this.#userLocationMarker = null;
      }

      if (
        userLocation &&
        this.#presenter.getFilterRadius() > 0 &&
        !this.#presenter.isShowAllMode()
      ) {
        const userCoords = [userLocation.latitude, userLocation.longitude];
        const radiusInMeters = this.#presenter.getFilterRadius() * 1000;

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
        if (filteredStoriesWithLocation.length > 0) {
          filteredStoriesWithLocation.forEach((story) => {
            const lat = parseFloat(story.lat);
            const lon = parseFloat(story.lon);
            if (!isNaN(lat) && !isNaN(lon)) {
              const marker = L.marker([lat, lon], {
                title: story.name || "Story Location",
              });
              marker.bindPopup(`
                        <div class="story-popup">
                            <b>${story.name || "Tanpa Nama"}</b><br>
                            ${
                              story.description
                                ? story.description.substring(0, 50) + "..."
                                : ""
                            }<br>
                            <a href="#/detail/${story.id}">Lihat Detail</a>
                        </div>
                    `);
              marker.addTo(this.#storyMarkersGroup);
              marker.storyId = story.id;
              bounds.extend([lat, lon]);
            }
          });
        }
        if (bounds && bounds.isValid()) {
          this.#map.fitBounds(bounds.pad(0.1));
        } else {
          this.#map.setView(userCoords, 13);
        }
      } else {
        const markers = [];
        filteredStoriesWithLocation.forEach((story) => {
          const lat = parseFloat(story.lat);
          const lon = parseFloat(story.lon);
          if (!isNaN(lat) && !isNaN(lon)) {
            const marker = L.marker([lat, lon], {
              title: story.name || "Story Location",
            });
            marker.bindPopup(`
              <div class="story-popup">
                  <b>${story.name || "Tanpa Nama"}</b><br>
                  ${
                    story.description
                      ? story.description.substring(0, 50) + "..."
                      : ""
                  }<br>
                  <a href="#/detail/${story.id}">Lihat Detail</a>
              </div>
            `);
            marker.addTo(this.#storyMarkersGroup);
            markers.push(marker);
            marker.storyId = story.id;
          }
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
        } else if (userLocation) {
          this.#map.setView(
            [userLocation.latitude, userLocation.longitude],
            10
          );
        }
      }
    } else if (!this.#storyMarkersGroup) {
      console.warn("Cannot add markers: storyMarkersGroup is not initialized.");
    }
  }

  showEmptyRadiusMessage(isGeneric = false) {
    if (this.#storiesListContainer) this.#storiesListContainer.innerHTML = "";
    if (this.#filterEmptyMessage) {
      this.#filterEmptyMessage.textContent = isGeneric
        ? "Tidak ada cerita yang cocok dengan filter Anda."
        : "Tidak ada cerita ditemukan dalam radius yang dipilih.";
      this.#filterEmptyMessage.style.display = "block";
    }
  }

  updatePaginationState(currentPage, hasMorePages, isLoading) {
    this.#currentPage = currentPage;
    this.#hasMorePages = hasMorePages;
    this.#isLoadingPage = isLoading;
    this.#renderPagination();
  }

  #renderPagination() {
    if (!this.#paginationContainer) return;

    this.#paginationContainer.innerHTML = createPaginationControlsTemplate(
      this.#currentPage,
      this.#hasMorePages,
      this.#isLoadingPage
    );

    this.#attachPaginationListeners();
  }

  #attachPaginationListeners() {
    const prevButton = this.#paginationContainer.querySelector("#prev-page");
    const nextButton = this.#paginationContainer.querySelector("#next-page");

    if (prevButton) {
      const newPrevButton = prevButton.cloneNode(true);
      prevButton.parentNode.replaceChild(newPrevButton, prevButton);

      newPrevButton.addEventListener("click", () => {
        if (!this.#isLoadingPage && this.#currentPage > 1) {
          this.#presenter.goToPreviousPage();
        }
      });
    }

    if (nextButton) {
      const newNextButton = nextButton.cloneNode(true);
      nextButton.parentNode.replaceChild(newNextButton, nextButton);

      newNextButton.addEventListener("click", () => {
        if (!this.#isLoadingPage && this.#hasMorePages) {
          this.#presenter.goToNextPage();
        }
      });
    }
  }

  #attachListClickListeners() {
    this.#storiesListContainer
      .querySelectorAll(".kartu-cerita")
      .forEach((card) => {
        card.addEventListener("click", (event) => {
          if (
            event.target.closest(".tombol-baca") ||
            event.target.closest(".tombol-bookmark-kartu") ||
            event.target.closest('a:not([href^="#/detail"])')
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
          }
        });
      });
  }

  #attachBookmarkListeners() {
    const buttons = this.#storiesListContainer.querySelectorAll(
      ".tombol-bookmark-kartu"
    );
    buttons.forEach((button) => {
      const newButton = button.cloneNode(true);
      button.parentNode.replaceChild(newButton, button);

      newButton.addEventListener("click", async (event) => {
        event.stopPropagation();
        event.preventDefault();

        const storyId = newButton.dataset.id;
        if (!this.#presenter) return;

        const story = await this.#presenter.getStoryByIdFromCache(storyId);

        if (!story) {
          Swal.fire({
            icon: "error",
            title: "Error",
            text: "Data cerita tidak ditemukan, coba lagi nanti.",
            confirmButtonColor: "#016b61",
          });
          return;
        }

        const storyInDB = await DatabaseHelper.getBookmarkById(storyId);

        if (storyInDB) {
          await DatabaseHelper.deleteBookmark(storyId);
          this.#updateBookmarkButton(newButton, false);

          Swal.fire({
            icon: "success",
            title: "Berhasil",
            text: "Cerita telah dihapus dari bookmark",
            timer: 1500,
            showConfirmButton: false,
          });
        } else {
          await DatabaseHelper.addBookmark(story);
          this.#updateBookmarkButton(newButton, true);

          Swal.fire({
            icon: "success",
            title: "Berhasil",
            text: "Cerita berhasil disimpan ke bookmark",
            timer: 1500,
            showConfirmButton: false,
          });
        }
        window.dispatchEvent(new Event("bookmark-updated"));
      });
    });
  }

  #checkAllBookmarkStatus = async () => {
    if (!this.#storiesListContainer) return;
    const buttons = this.#storiesListContainer.querySelectorAll(
      ".tombol-bookmark-kartu"
    );
    if (buttons.length === 0) return;

    const bookmarks = await DatabaseHelper.getAllBookmarks();
    const bookmarkIds = new Set(bookmarks.map((b) => b.id));

    buttons.forEach((button) => {
      const storyId = button.dataset.id;
      const isBookmarked = bookmarkIds.has(storyId);
      this.#updateBookmarkButton(button, isBookmarked);
    });
  };

  #updateBookmarkButton(button, isBookmarked) {
    if (isBookmarked) {
      button.innerHTML =
        '<i class="fa-solid fa-bookmark" aria-hidden="true"></i>';
      button.classList.add("bookmarked");
      button.setAttribute("aria-label", "Hapus bookmark");
    } else {
      button.innerHTML =
        '<i class="fa-regular fa-bookmark" aria-hidden="true"></i>';
      button.classList.remove("bookmarked");
      button.setAttribute("aria-label", "Simpan bookmark");
    }
  }

  showLoadingStories() {
    if (this.#storiesLoadingIndicator)
      this.#storiesLoadingIndicator.style.display = "block";
    if (this.#storiesListContainer) this.#storiesListContainer.innerHTML = "";
    if (this.#storiesErrorContainer)
      this.#storiesErrorContainer.style.display = "none";
    if (this.#filterEmptyMessage)
      this.#filterEmptyMessage.style.display = "none";
  }

  hideLoadingStories() {
    if (this.#storiesLoadingIndicator)
      this.#storiesLoadingIndicator.style.display = "none";
  }

  showErrorStories(message) {
    if (this.#storiesListContainer) this.#storiesListContainer.innerHTML = "";
    if (this.#storiesErrorContainer) {
      this.#storiesErrorContainer.innerHTML = createErrorTemplate(message);
      this.#storiesErrorContainer.style.display = "block";
    }
    if (this.#filterEmptyMessage)
      this.#filterEmptyMessage.style.display = "none";
  }

  showEmptyStories() {
    if (this.#storiesListContainer) {
      this.#storiesListContainer.innerHTML =
        '<p class="empty-message">Belum ada cerita yang ditambahkan.</p>';
    }
  }

  async destroy() {
    window.removeEventListener(
      "bookmark-updated",
      this.#checkAllBookmarkStatus
    );

    if (this.#map) {
      this.#map.destroy();
      this.#map = null;
      this.#storyMarkersGroup = null;
    }
  }
}

export default StoriesPage;
