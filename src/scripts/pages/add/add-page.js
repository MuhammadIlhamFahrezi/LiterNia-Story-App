import { createAddStoryFormTemplate } from "../../templates";
import AddPresenter from "./add-presenter";
import Map from "../../utils/map";
import Camera from "../../utils/camera";
import CONFIG from "../../config";

class AddPage {
  #presenter = null;
  #map = null;
  #camera = null;
  #form = null;
  #descriptionInput = null;
  #photoInput = null;
  #latitudeInput = null;
  #longitudeInput = null;
  #imagePreviewContainer = null;
  #cameraContainer = null;
  #cameraVideoButton = null;
  #cameraTakeButton = null;
  #closeCameraButton = null;
  #mapLoadingIndicator = null;
  #formLoadingIndicator = null;
  #errorMessage = null;
  #successMessage = null;
  #selectedFile = null;
  #descriptionError = null;
  #photoError = null;
  #locationError = null;

  async render() {
    return createAddStoryFormTemplate();
  }

  async afterRender() {
    this.#presenter = new AddPresenter({ view: this });

    this.#form = document.getElementById("add-story-form");
    this.#descriptionInput = document.getElementById("story-description");
    this.#photoInput = document.getElementById("gambar-cerita");
    this.#latitudeInput = document.getElementById("latitude-input");
    this.#longitudeInput = document.getElementById("longitude-input");
    this.#imagePreviewContainer = document.getElementById(
      "image-preview-container"
    );
    this.#cameraContainer = document.getElementById("wadah-camera");
    this.#cameraVideoButton = document.getElementById("open-camera-button");
    this.#cameraTakeButton = document.getElementById("camera-take-button");
    this.#closeCameraButton = document.getElementById("close-camera-button");
    this.#mapLoadingIndicator = document.getElementById(
      "map-loading-indicator-add"
    );
    this.#formLoadingIndicator = document.getElementById("loading-indicator");
    this.#errorMessage = document.getElementById("error-message");
    this.#successMessage = document.getElementById("success-message");
    this.#descriptionError = document.getElementById("description-error");
    this.#photoError = document.getElementById("photo-error");
    this.#locationError = document.getElementById("location-error");

    if (
      !this.#form ||
      !this.#latitudeInput ||
      !this.#longitudeInput ||
      !this.#descriptionInput
    ) {
      console.error("Required form elements not found!");
      this.showError("Gagal memuat form tambah cerita.");
      return;
    }

    await this.#initializeMap();

    this.#initializeCamera();

    this.#setupEventListeners();

    console.log("AddPage rendered and initialized");
  }

  async #initializeMap() {
    this.#mapLoadingIndicator.style.display = "block";
    try {
      const position = await Map.getCurrentPosition({ timeout: 5000 }).catch(
        () => null
      );
      const center = position
        ? [position.coords.latitude, position.coords.longitude]
        : [-6.2, 106.816666];
      const initialZoom = position ? 15 : 10;

      this.#map = new Map("add-story-map", { center, zoom: initialZoom });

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

      const initialCoords = this.#map.getCenter();
      this.#updateCoordinateInputs(
        initialCoords.latitude,
        initialCoords.longitude
      );
      this.#map.addOrUpdateLocationMarker(
        [initialCoords.latitude, initialCoords.longitude],
        { draggable: true },
        this.#handleMarkerDragEnd
      );

      this.#map.addMapEventListener("click", this.#handleMapClick);

      this.#mapLoadingIndicator.style.display = "none";
    } catch (error) {
      console.error("Failed to initialize map on add page:", error);
      this.#mapLoadingIndicator.style.display = "none";
      const mapContainer = document.getElementById("add-story-map");
      if (mapContainer)
        mapContainer.innerHTML = createErrorTemplate("Gagal memuat peta.");
    }
  }

  #initializeCamera() {
    const videoElement = document.getElementById("camera-video");
    const canvasElement = document.getElementById("camera-canvas");
    const selectElement = document.getElementById("camera-select");
    if (videoElement && canvasElement) {
      this.#camera = new Camera({
        videoElement,
        canvasElement,
        selectCameraElement: selectElement,
      });
      console.log("Camera utility initialized.");
    } else {
      console.error("Camera elements not found!");

      if (this.#cameraVideoButton) this.#cameraVideoButton.disabled = true;
    }
  }

  #setupEventListeners() {
    this.#form.addEventListener("submit", async (event) => {
      event.preventDefault();
      this.#hideFeedback();

      if (!this.#validateAllFields()) {
        this.showError(
          "Mohon perbaiki kesalahan pada form sebelum melanjutkan."
        );
        return;
      }

      const formData = this.#getFormData();
      if (!formData) return;

      await this.#presenter.addStory(formData);
    });

    this.#descriptionInput.addEventListener("blur", () => {
      this.#validateDescription();
      this.#hideDescriptionTooltip();
    });

    this.#descriptionInput.addEventListener("input", () => {
      if (this.#descriptionError.textContent) {
        this.#hideFieldError(this.#descriptionError, this.#descriptionInput);
      }
      this.#updateDescriptionTooltip();
    });

    this.#descriptionInput.addEventListener("focus", () => {
      this.#showDescriptionTooltip();
    });

    this.#photoInput.addEventListener("change", (event) => {
      const file = event.target.files?.[0];
      if (file) {
        if (this.#validatePhoto(file)) {
          this.#selectedFile = file;
          this.#displayImagePreview(file);
          this.#hideCamera();
          this.#hideFieldError(this.#photoError, null);
        }
      }
    });

    this.#cameraVideoButton.addEventListener("click", async () => {
      if (this.#cameraContainer.classList.contains("open")) {
        this.#hideCamera();
      } else {
        await this.#showCamera();
      }
    });

    this.#closeCameraButton?.addEventListener("click", () => {
      this.#hideCamera();
    });

    this.#cameraTakeButton?.addEventListener("click", async () => {
      if (this.#camera) {
        const blob = await this.#camera.takePicture();
        if (blob) {
          const fileName = `camera_${Date.now()}.png`;
          const file = new File([blob], fileName, { type: blob.type });
          if (this.#validatePhoto(file)) {
            this.#selectedFile = file;
            this.#displayImagePreview(blob);
            this.#hideCamera();
            this.#hideFieldError(this.#photoError, null);
          }
        } else {
          this.showError("Gagal mengambil gambar dari kamera.");
        }
      }
    });
  }

  #handleMapClick = (event) => {
    const { lat, lng } = event.latlng;
    this.#updateCoordinateInputs(lat, lng);
    this.#map.addOrUpdateLocationMarker(
      [lat, lng],
      { draggable: true },
      this.#handleMarkerDragEnd
    );
    this.#hideFieldError(this.#locationError, null);
  };

  #handleMarkerDragEnd = ({ latitude, longitude }) => {
    this.#updateCoordinateInputs(latitude, longitude);
    this.#hideFieldError(this.#locationError, null);
  };

  #updateCoordinateInputs(lat, lon) {
    this.#latitudeInput.value = lat.toFixed(6);
    this.#longitudeInput.value = lon.toFixed(6);
  }

  #showDescriptionTooltip() {
    const tooltip = document.getElementById("description-tooltip");
    if (tooltip) {
      tooltip.style.display = "block";
      this.#updateDescriptionTooltip();
    }
  }

  #hideDescriptionTooltip() {
    const tooltip = document.getElementById("description-tooltip");
    if (tooltip) {
      tooltip.style.display = "none";
    }
  }

  #updateDescriptionTooltip() {
    const description = this.#descriptionInput.value.trim();

    const notEmpty = document.getElementById("req-desc-not-empty");
    const minLength = document.getElementById("req-desc-length");

    if (notEmpty) {
      if (description.length > 0) {
        notEmpty.classList.add("valid");
        notEmpty.classList.remove("invalid");
      } else {
        notEmpty.classList.add("invalid");
        notEmpty.classList.remove("valid");
      }
    }

    if (minLength) {
      if (description.length >= 10) {
        minLength.classList.add("valid");
        minLength.classList.remove("invalid");
      } else {
        minLength.classList.add("invalid");
        minLength.classList.remove("valid");
      }
    }
  }

  #validateDescription() {
    const description = this.#descriptionInput.value.trim();

    if (description.length === 0) {
      this.#showFieldError(
        this.#descriptionError,
        this.#descriptionInput,
        "Deskripsi cerita harus diisi."
      );
      return false;
    }

    if (description.length < 10) {
      this.#showFieldError(
        this.#descriptionError,
        this.#descriptionInput,
        "Deskripsi cerita minimal 10 karakter."
      );
      return false;
    }

    this.#hideFieldError(this.#descriptionError, this.#descriptionInput);
    return true;
  }

  #validatePhoto(file = null) {
    const fileToValidate = file || this.#selectedFile;

    if (!fileToValidate) {
      this.#showFieldError(
        this.#photoError,
        null,
        "Gambar cerita wajib diisi (upload atau ambil foto)."
      );
      return false;
    }

    if (fileToValidate.size > 1000000) {
      this.#showFieldError(
        this.#photoError,
        null,
        "Ukuran gambar tidak boleh lebih dari 1MB."
      );
      return false;
    }

    const validTypes = ["image/jpeg", "image/png"];
    if (!validTypes.includes(fileToValidate.type)) {
      this.#showFieldError(
        this.#photoError,
        null,
        "Format gambar harus JPG atau PNG."
      );
      return false;
    }

    this.#hideFieldError(this.#photoError, null);
    return true;
  }

  #validateLocation() {
    const lat = this.#latitudeInput.value;
    const lon = this.#longitudeInput.value;

    if (lat === "" || lon === "") {
      this.#showFieldError(
        this.#locationError,
        null,
        "Pilih lokasi cerita di peta."
      );
      return false;
    }

    this.#hideFieldError(this.#locationError, null);
    return true;
  }

  #validateAllFields() {
    const descValid = this.#validateDescription();
    const photoValid = this.#validatePhoto();
    const locationValid = this.#validateLocation();

    return descValid && photoValid && locationValid;
  }

  #showFieldError(errorElement, inputElement, message) {
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.style.display = "block";
    }
    if (inputElement) {
      inputElement.classList.add("input-error");
    }
  }

  #hideFieldError(errorElement, inputElement) {
    if (errorElement) {
      errorElement.textContent = "";
      errorElement.style.display = "none";
    }
    if (inputElement) {
      inputElement.classList.remove("input-error");
    }
  }

  async #showCamera() {
    if (!this.#camera) {
      this.showError("Fitur kamera tidak tersedia.");
      return;
    }
    const launched = await this.#camera.launch();
    if (launched) {
      this.#cameraContainer.classList.add("open");
      this.#cameraVideoButton.textContent = "Tutup Kamera";
      this.#cameraVideoButton.innerHTML =
        '<i class="fa-solid fa-times" aria-hidden="true"></i> Tutup Kamera';
      this.#photoInput.value = "";
      this.#selectedFile = null;
      this.#imagePreviewContainer.innerHTML = "";
    }
  }

  #hideCamera() {
    if (this.#camera) {
      this.#camera.stop();
    }
    this.#cameraContainer.classList.remove("open");
    this.#cameraVideoButton.textContent = "Buka Kamera";
    this.#cameraVideoButton.innerHTML =
      '<i class="fa-solid fa-camera" aria-hidden="true"></i> Buka Kamera';
  }

  #displayImagePreview(fileOrBlob) {
    const reader = new FileReader();
    reader.onload = (e) => {
      this.#imagePreviewContainer.innerHTML = `
              <img src="${
                e.target.result
              }" alt="Preview Gambar Cerita" class="image-preview"/>
              <span>${
                fileOrBlob instanceof File
                  ? fileOrBlob.name
                  : "camera_capture.png"
              }</span>
          `;
    };
    if (fileOrBlob instanceof Blob) {
      reader.readAsDataURL(fileOrBlob);
    } else {
      console.error("Invalid file/blob for preview");
    }
  }

  #getFormData() {
    const formData = new FormData();
    formData.append("description", this.#descriptionInput.value);
    formData.append("photo", this.#selectedFile);
    formData.append("lat", this.#latitudeInput.value);
    formData.append("lon", this.#longitudeInput.value);

    return formData;
  }

  showLoading() {
    this.#formLoadingIndicator.style.display = "block";
    this.#form.querySelector('button[type="submit"]').disabled = true;
  }

  hideLoading() {
    this.#formLoadingIndicator.style.display = "none";
    this.#form.querySelector('button[type="submit"]').disabled = false;
  }

  showSuccess(message) {
    this.#successMessage.innerText = message;
    this.#successMessage.style.display = "block";
  }

  showError(message) {
    this.#errorMessage.innerText = message || "Terjadi kesalahan.";
    this.#errorMessage.style.display = "block";
  }

  #hideFeedback() {
    this.#errorMessage.style.display = "none";
    this.#successMessage.style.display = "none";
  }

  clearForm() {
    this.#form.reset();
    this.#imagePreviewContainer.innerHTML = "";
    this.#selectedFile = null;

    this.#hideFieldError(this.#descriptionError, this.#descriptionInput);
    this.#hideFieldError(this.#photoError, null);
    this.#hideFieldError(this.#locationError, null);

    if (this.#map) {
      const initialCenter = this.#map.getCenter();
      this.#updateCoordinateInputs(
        initialCenter.latitude,
        initialCenter.longitude
      );
      this.#map.addOrUpdateLocationMarker(
        [initialCenter.latitude, initialCenter.longitude],
        { draggable: true },
        this.#handleMarkerDragEnd
      );
      this.#map.setView([initialCenter.latitude, initialCenter.longitude]);
    }

    this.#hideCamera();
  }

  navigateToStories() {
    window.location.hash = "#/stories";
  }

  navigateToQueue() {
    window.location.hash = "#/queue";
  }

  async destroy() {
    this.#hideCamera();
    if (this.#map) {
      this.#map.removeMapEventListener("click", this.#handleMapClick);

      this.#map.destroy();
      this.#map = null;
    }
    console.log("AddPage destroyed");
  }
}

export default AddPage;
