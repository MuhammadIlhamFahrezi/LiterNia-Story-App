import L from "leaflet";
import CONFIG from "../config";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

class Map {
  #map = null;
  #baseLayers = {};
  #overlayLayers = {};
  #layerControl = null;
  #defaultZoom = 13;
  #defaultCenter = [-6.2, 106.816666];
  #currentLocationMarker = null;

  constructor(selector, options = {}) {
    this.#defaultZoom = options.zoom || this.#defaultZoom;
    this.#defaultCenter = options.center || this.#defaultCenter;

    try {
      this.#map = L.map(selector, {
        center: this.#defaultCenter,
        zoom: this.#defaultZoom,
        scrollWheelZoom: options.scrollWheelZoom === true,
      });
      this.#layerControl = L.control
        .layers(this.#baseLayers, this.#overlayLayers)
        .addTo(this.#map);
    } catch (error) {
      const mapContainer = document.getElementById(selector);
      if (mapContainer) {
        mapContainer.innerHTML = `<div class="error-message">Gagal memuat peta: ${error.message}</div>`;
      }
      throw error;
    }
  }

  static async getCurrentPosition(options = {}) {
    return new Promise((resolve, reject) => {
      if (!("geolocation" in navigator)) {
        reject(new Error("Geolocation API tidak didukung oleh browser ini."));
        return;
      }
      navigator.geolocation.getCurrentPosition(resolve, reject, options);
    });
  }

  static async getPlaceNameByCoordinate(latitude, longitude) {
    if (
      !CONFIG.MAP_API_KEY ||
      CONFIG.MAP_API_KEY === "default_map_key_if_not_set"
    ) {
      return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
    }
    const url = `https://api.maptiler.com/geocoding/${longitude},${latitude}.json?key=${CONFIG.MAP_API_KEY}`;
    try {
      const response = await fetch(url);
      if (!response.ok)
        throw new Error(`Geocoding request failed: ${response.statusText}`);
      const data = await response.json();
      const feature = data.features?.[0];
      if (feature) {
        const place =
          feature.context?.find(
            (c) => c.id?.startsWith("place") || c.id?.startsWith("locality")
          )?.text || "";
        const country =
          feature.context?.find((c) => c.id?.startsWith("country"))?.text || "";
        const region =
          feature.context?.find((c) => c.id?.startsWith("region"))?.text || "";
        let placeName = feature.place_name || feature.text || "";
        if (placeName.includes(",")) {
          const parts = placeName.split(",");
          placeName = parts.slice(0, 2).join(",").trim();
        } else if (place && country) {
          placeName = `${place}, ${country}`;
        } else if (place) {
          placeName = place;
        } else if (region && country) {
          placeName = `${region}, ${country}`;
        }
        return placeName || `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
      }
      return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
    } catch (error) {
      return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
    }
  }

  addTileLayer(name, urlTemplate, options, isDefault = false) {
    const tileLayer = L.tileLayer(urlTemplate, options);
    this.#baseLayers[name] = tileLayer;
    if (this.#layerControl) {
      this.#layerControl.addBaseLayer(tileLayer, name);
    }

    if (
      isDefault ||
      !this.#map.hasLayer(this.#baseLayers[Object.keys(this.#baseLayers)[0]])
    ) {
      tileLayer.addTo(this.#map);
    }
    return tileLayer;
  }

  addMarker(coordinates, markerOptions = {}, popupContent = null) {
    const marker = L.marker(coordinates, {
      alt: markerOptions.title || `Marker at ${coordinates}`,
      ...markerOptions,
    });
    if (popupContent) {
      if (typeof popupContent === "string") {
        marker.bindPopup(popupContent);
      } else if (typeof popupContent === "object" && popupContent !== null) {
        marker.bindPopup(
          popupContent.content || "",
          popupContent.options || {}
        );
      }
    }
    marker.addTo(this.#map);
    return marker;
  }

  addOrUpdateLocationMarker(
    coordinates,
    options = { draggable: false },
    onDragEndCallback = null
  ) {
    if (!this.#map) return null;

    const markerOptions = {
      draggable: options.draggable,
      alt: options.alt || "Lokasi terpilih",
    };

    if (this.#currentLocationMarker) {
      this.#currentLocationMarker.setLatLng(coordinates);
      if (
        options.draggable &&
        !this.#currentLocationMarker.dragging?.enabled()
      ) {
        this.#currentLocationMarker.dragging.enable();
      } else if (
        !options.draggable &&
        this.#currentLocationMarker.dragging?.enabled()
      ) {
        this.#currentLocationMarker.dragging.disable();
      }
    } else {
      this.#currentLocationMarker = L.marker(coordinates, markerOptions).addTo(
        this.#map
      );

      if (options.draggable && typeof onDragEndCallback === "function") {
        this.#currentLocationMarker.on("dragend", (event) => {
          const marker = event.target;
          const position = marker.getLatLng();
          onDragEndCallback({
            latitude: position.lat,
            longitude: position.lng,
          });
        });
      }
    }
    return this.#currentLocationMarker;
  }

  addOverlayGroup(name, layerGroup, isDefault = false) {
    this.#overlayLayers[name] = layerGroup;
    if (this.#layerControl) {
      this.#layerControl.addOverlay(layerGroup, name);
    }
    if (isDefault) {
      layerGroup.addTo(this.#map);
    }
  }

  setView(coordinates, zoomLevel = null) {
    if (!this.#map) return;
    const zoom = zoomLevel !== null ? zoomLevel : this.#map.getZoom();
    this.#map.setView(coordinates, zoom);
  }

  flyTo(coordinates, zoomLevel = null) {
    if (!this.#map) return;
    const zoom = zoomLevel !== null ? zoomLevel : this.#map.getZoom();
    this.#map.flyTo(coordinates, zoom);
  }

  fitBounds(bounds) {
    if (bounds && this.#map && bounds.isValid()) {
      this.#map.fitBounds(bounds);
    }
  }

  addMapEventListener(eventName, callback) {
    if (this.#map) {
      this.#map.on(eventName, callback);
    }
  }

  removeMapEventListener(eventName, callback) {
    if (this.#map) {
      this.#map.off(eventName, callback);
    }
  }

  getLeafletInstance() {
    return this.#map;
  }

  getCenter() {
    if (!this.#map) return null;
    const { lat, lng } = this.#map.getCenter();
    return { latitude: lat, longitude: lng };
  }

  destroy() {
    if (this.#map) {
      if (this.#currentLocationMarker) {
        this.#currentLocationMarker.off("dragend");
      }
      this.#map.remove();
      this.#map = null;
      this.#currentLocationMarker = null;
    }
  }
}

export default Map;
