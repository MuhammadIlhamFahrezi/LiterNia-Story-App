import StoryAPI from "../../data/api";
import {
  calculateHaversineDistance,
  getCurrentPosition,
} from "../../utils/geolocation";

class StoriesPresenter {
  #view = null;
  #model = null;
  #currentPage = 1;
  #itemsPerPage = 8;
  #isLoading = false;

  #userLocation = null;
  #filterRadius = 5;
  #isFilterActive = false;
  #showAllMode = true;

  #allStoriesCache = [];
  #hasMoreStoriesFromAPI = true;
  #lastFetchedAPIPage = 0;

  #filteredStories = [];
  #currentFilteredPage = 1;

  #searchQuery = "";
  #sortCriteria = "newest";

  constructor({ view, model = StoryAPI }) {
    this.#view = view;
    this.#model = model;
    this.#initialize();
  }

  async #initialize() {
    await this.loadPage(1);

    this.#view.showFilterLoading();
    try {
      const position = await getCurrentPosition({
        timeout: 10000,
        enableHighAccuracy: true,
      });
      this.#userLocation = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };

      this.#view.showFilterControls(this.#filterRadius);
    } catch (error) {
      this.#userLocation = null;
      this.#isFilterActive = false;
      this.#view.showFilterError(
        "Gagal mendapatkan lokasi Anda. Filter jarak dinonaktifkan."
      );
    }
  }

  isFilterActive() {
    return (
      !this.#showAllMode ||
      this.#isFilterActive ||
      this.#searchQuery ||
      this.#sortCriteria !== "newest"
    );
  }

  isShowAllMode() {
    return this.#showAllMode;
  }

  getUserLocation() {
    return this.#userLocation;
  }

  getFilterRadius() {
    return this.#filterRadius;
  }

  async loadPage(pageNumber) {
    if (this.#isLoading) return;

    this.#currentPage = pageNumber;
    this.#currentFilteredPage = pageNumber;

    if (this.#showAllMode) {
      await this.#loadNormalPagination(pageNumber);
    } else {
      await this.#loadAllStoriesAndFilter();
    }
  }

  async #loadNormalPagination(pageNumber) {
    this.#isLoading = true;
    this.#view.showLoadingStories();
    this.#view.updatePaginationState(pageNumber, true, true);

    try {
      const stories = await this.#model.ambilSemuaCerita(
        pageNumber,
        this.#itemsPerPage
      );

      const hasMorePages = stories.length === this.#itemsPerPage;

      this.#view.updatePaginationState(pageNumber, hasMorePages, false);

      if (stories.length === 0 && pageNumber === 1) {
        this.#view.showEmptyStories();
        this.#view.tampilkanDaftarCerita([], []);
      } else {
        const storiesWithLocation = stories.filter(
          (story) =>
            story.lat != null &&
            story.lon != null &&
            !isNaN(parseFloat(story.lat)) &&
            !isNaN(parseFloat(story.lon))
        );
        this.#view.tampilkanDaftarCerita(stories, storiesWithLocation);
      }
    } catch (error) {
      this.#view.showErrorStories(error.message || "Gagal memuat cerita.");
      this.#view.updatePaginationState(pageNumber, false, false);
    } finally {
      this.#isLoading = false;
      this.#view.hideLoadingStories();
    }
  }

  async #loadAllStoriesAndFilter() {
    this.#isLoading = true;
    this.#view.showLoadingStories();
    this.#view.updatePaginationState(this.#currentFilteredPage, true, true);

    try {
      await this.#fetchAllStoriesIfNeeded();

      let processedStories = [...this.#allStoriesCache];

      if (this.#isFilterActive && this.#userLocation) {
        processedStories = processedStories.filter((story) => {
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

      if (this.#searchQuery) {
        const query = this.#searchQuery.toLowerCase();
        processedStories = processedStories.filter(
          (story) =>
            story.name.toLowerCase().includes(query) ||
            story.description.toLowerCase().includes(query)
        );
      }

      processedStories.sort((a, b) => {
        switch (this.#sortCriteria) {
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

      this.#filteredStories = processedStories;

      const startIndex = (this.#currentFilteredPage - 1) * this.#itemsPerPage;
      const endIndex = startIndex + this.#itemsPerPage;
      const storiesForCurrentPage = this.#filteredStories.slice(
        startIndex,
        endIndex
      );

      const hasMorePages = endIndex < this.#filteredStories.length;

      this.#view.updatePaginationState(
        this.#currentFilteredPage,
        hasMorePages,
        false
      );

      if (this.#filteredStories.length === 0) {
        this.#view.showEmptyRadiusMessage(true);
        this.#view.tampilkanDaftarCerita([], []);
      } else {
        const storiesWithLocation = storiesForCurrentPage.filter(
          (story) =>
            story.lat != null &&
            story.lon != null &&
            !isNaN(parseFloat(story.lat)) &&
            !isNaN(parseFloat(story.lon))
        );
        this.#view.tampilkanDaftarCerita(
          storiesForCurrentPage,
          storiesWithLocation
        );
      }
    } catch (error) {
      this.#view.showErrorStories(error.message || "Gagal memuat cerita.");
      this.#view.updatePaginationState(this.#currentFilteredPage, false, false);
    } finally {
      this.#isLoading = false;
      this.#view.hideLoadingStories();
    }
  }

  async #fetchAllStoriesIfNeeded() {
    if (!this.#hasMoreStoriesFromAPI) return;

    let currentAPIPage = this.#lastFetchedAPIPage + 1;

    while (this.#hasMoreStoriesFromAPI) {
      try {
        const stories = await this.#model.ambilSemuaCerita(
          currentAPIPage,
          this.#itemsPerPage
        );

        if (stories.length === 0) {
          this.#hasMoreStoriesFromAPI = false;
          break;
        }

        stories.forEach((story) => {
          if (!this.#allStoriesCache.find((s) => s.id === story.id)) {
            this.#allStoriesCache.push(story);
          }
        });

        this.#lastFetchedAPIPage = currentAPIPage;

        if (stories.length < this.#itemsPerPage) {
          this.#hasMoreStoriesFromAPI = false;
          break;
        }

        currentAPIPage++;
      } catch (error) {
        console.error("Error fetching stories:", error);
        this.#hasMoreStoriesFromAPI = false;
        break;
      }
    }
  }

  async getStoryByIdFromCache(id) {
    let story = this.#allStoriesCache.find((s) => s.id === id);
    if (story) return story;

    story = this.#filteredStories.find((s) => s.id === id);
    if (story) return story;

    try {
      story = await this.#model.ambilDetailCerita(id);
      if (story && !this.#allStoriesCache.find((s) => s.id === story.id)) {
        this.#allStoriesCache.push(story);
      }
      return story;
    } catch (error) {
      console.error("Gagal mengambil detail cerita untuk bookmark:", error);
      return null;
    }
  }

  setFilterRadius(radius) {
    if (this.#userLocation) {
      this.#filterRadius = radius;
      this.#isFilterActive = radius > 0;
      this.#showAllMode = false;
      this.#currentFilteredPage = 1;
      this.loadPage(1);
      this.#view.showFilterControls(this.#filterRadius);
    } else {
      this.#view.showFilterError(
        "Lokasi Anda tidak tersedia untuk mengaktifkan filter."
      );
    }
  }

  resetFilter() {
    if (this.#userLocation) {
      this.#filterRadius = 5;
      this.#isFilterActive = true;
      this.#showAllMode = false;
      this.#currentFilteredPage = 1;
      this.loadPage(1);
      this.#view.showFilterControls(this.#filterRadius);
    } else {
      this.#view.showFilterError(
        "Lokasi Anda tidak tersedia untuk mengaktifkan filter."
      );
    }
  }

  showAllStories() {
    this.#showAllMode = true;
    this.#isFilterActive = false;
    this.#currentPage = 1;
    this.#currentFilteredPage = 1;

    this.#allStoriesCache = [];
    this.#hasMoreStoriesFromAPI = true;
    this.#lastFetchedAPIPage = 0;
    this.#searchQuery = "";
    this.#sortCriteria = "newest";

    this.loadPage(1);

    if (this.#userLocation) {
      this.#view.showFilterControls(this.#filterRadius);
    }
  }

  setSearchQuery(query) {
    this.#searchQuery = query.trim();
    this.#showAllMode = false;
    this.#currentFilteredPage = 1;
    this.loadPage(1);
  }

  setSortCriteria(criteria) {
    this.#sortCriteria = criteria;
    this.#showAllMode = false;
    this.#currentFilteredPage = 1;
    this.loadPage(1);
  }

  goToNextPage() {
    if (this.#isLoading) return;

    if (!this.#showAllMode) {
      const hasMore =
        this.#currentFilteredPage * this.#itemsPerPage <
        this.#filteredStories.length;
      if (hasMore) {
        this.loadPage(this.#currentFilteredPage + 1);
      }
    } else {
      this.loadPage(this.#currentPage + 1);
    }
  }

  goToPreviousPage() {
    if (this.#isLoading) return;

    if (!this.#showAllMode) {
      if (this.#currentFilteredPage > 1) {
        this.loadPage(this.#currentFilteredPage - 1);
      }
    } else {
      if (this.#currentPage > 1) {
        this.loadPage(this.#currentPage - 1);
      }
    }
  }
}

export default StoriesPresenter;
