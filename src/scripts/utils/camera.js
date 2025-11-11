class Camera {
  #currentStream = null;
  #streaming = false;
  #videoElement = null;
  #canvasElement = null;
  #selectCameraElement = null;
  #width = 640;
  #height = 0;

  constructor({
    videoElement,
    canvasElement,
    selectCameraElement,
    options = {},
  }) {
    if (!videoElement || !canvasElement) {
      throw new Error("Video and Canvas elements are required for Camera.");
    }
    this.#videoElement = videoElement;
    this.#canvasElement = canvasElement;
    this.#selectCameraElement = selectCameraElement;
    this.#width = options.width || this.#width;

    this.#initialListener();
    Camera._initializeGlobalStreamList();
  }

  static _initializeGlobalStreamList() {
    if (!Array.isArray(window.activeMediaStreams)) {
      window.activeMediaStreams = [];
    }
  }

  static addNewStream(stream) {
    if (!(stream instanceof MediaStream)) return;
    Camera._initializeGlobalStreamList();

    window.activeMediaStreams = window.activeMediaStreams.filter(
      (s) => s.id !== stream.id,
    );
    window.activeMediaStreams.push(stream);
    console.log("Active streams:", window.activeMediaStreams.length);
  }

  static stopAllStreams() {
    Camera._initializeGlobalStreamList();
    console.log(`Stopping ${window.activeMediaStreams.length} streams...`);
    window.activeMediaStreams.forEach((stream) => {
      if (stream && typeof stream.getTracks === "function") {
        stream.getTracks().forEach((track) => {
          if (track.readyState === "live") {
            track.stop();
            console.log(`Track stopped: ${track.kind} (${track.label})`);
          }
        });
      }
    });
    window.activeMediaStreams = [];
  }

  #initialListener() {
    this.#videoElement.addEventListener(
      "canplay",
      () => {
        if (this.#streaming) return;

        this.#height =
          (this.#videoElement.videoHeight * this.#width) /
          this.#videoElement.videoWidth;

        this.#videoElement.setAttribute("width", this.#width);
        this.#videoElement.setAttribute("height", this.#height);
        this.#canvasElement.setAttribute("width", this.#width);
        this.#canvasElement.setAttribute("height", this.#height);

        this.#streaming = true;
        console.log(
          "Camera stream started with resolution:",
          this.#width,
          "x",
          this.#height,
        );
      },
      false,
    );

    if (this.#selectCameraElement) {
      this.#selectCameraElement.onchange = async () => {
        console.log("Camera selection changed");
        await this.stop();
        await this.launch();
      };
    }
  }

  async #populateDeviceList() {
    if (!this.#selectCameraElement) return;

    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(
        (device) => device.kind === "videoinput",
      );

      const currentDeviceId = this.#currentStream
        ?.getVideoTracks()[0]
        ?.getSettings()?.deviceId;

      this.#selectCameraElement.innerHTML = videoDevices
        .map(
          (device, index) => `
         <option value="${device.deviceId}" ${
           device.deviceId === currentDeviceId ? "selected" : ""
         }>
           ${device.label || `Kamera ${index + 1}`}
         </option>
       `,
        )
        .join("");

      console.log("Camera list populated:", videoDevices);
    } catch (error) {
      console.error("Failed to populate camera list:", error);
      this.#selectCameraElement.innerHTML =
        '<option value="">Gagal memuat kamera</option>';
    }
  }

  async #getStream() {
    this.stop();

    try {
      const constraints = {
        video: {
          width: { ideal: this.#width },
        },
        audio: false,
      };

      if (
        this.#selectCameraElement &&
        this.#selectCameraElement.value &&
        this.#streaming
      ) {
        constraints.video.deviceId = { exact: this.#selectCameraElement.value };
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      this.#currentStream = stream;
      Camera.addNewStream(stream);
      await this.#populateDeviceList();
      return stream;
    } catch (error) {
      console.error("Error getting camera stream:", error);

      if (error.name === "NotAllowedError") {
        alert("Izin akses kamera ditolak. Fitur kamera tidak dapat digunakan.");
      } else if (
        error.name === "NotFoundError" ||
        error.name === "DevicesNotFoundError"
      ) {
        alert("Tidak ada kamera yang ditemukan di perangkat ini.");
      } else {
        alert(`Gagal mengakses kamera: ${error.message}`);
      }
      this.#currentStream = null;

      if (this.#selectCameraElement) {
        this.#selectCameraElement.innerHTML =
          '<option value="">Kamera tidak tersedia</option>';
      }
      return null;
    }
  }

  #clearCanvas() {
    const context = this.#canvasElement.getContext("2d");
    context.fillStyle = "#f0f0f0";
    context.fillRect(
      0,
      0,
      this.#canvasElement.width,
      this.#canvasElement.height,
    );
  }

  async launch() {
    console.log("Launching camera...");
    this.#clearCanvas();
    const stream = await this.#getStream();
    if (stream && this.#videoElement) {
      this.#videoElement.srcObject = stream;
      this.#videoElement
        .play()
        .catch((e) => console.error("Video play failed:", e));
      return true;
    }
    return false;
  }

  stop() {
    console.log("Stopping camera stream...");
    if (
      this.#currentStream &&
      typeof this.#currentStream.getTracks === "function"
    ) {
      this.#currentStream.getTracks().forEach((track) => {
        if (track.readyState === "live") {
          track.stop();
          console.log(`Track stopped: ${track.kind} (${track.label})`);
        }
      });
    }

    if (this.#videoElement) {
      this.#videoElement.srcObject = null;
      this.#videoElement.pause();

      this.#videoElement.removeAttribute("width");
      this.#videoElement.removeAttribute("height");
    }
    this.#streaming = false;
    this.#currentStream = null;
    this.#height = 0;
    this.#clearCanvas();
    console.log("Camera stream stopped.");
  }

  async takePicture(options = { type: "image/png", quality: 0.9 }) {
    if (
      !this.#streaming ||
      !this.#currentStream ||
      !this.#videoElement.videoWidth
    ) {
      console.error("Camera stream not active or ready.");
      this.#clearCanvas();
      return null;
    }

    const currentWidth = this.#videoElement.videoWidth;
    const currentHeight = this.#videoElement.videoHeight;
    if (
      this.#canvasElement.width !== currentWidth ||
      this.#canvasElement.height !== currentHeight
    ) {
      console.warn(
        `Canvas size mismatch (${this.#canvasElement.width}x${
          this.#canvasElement.height
        }) vs Video size (${currentWidth}x${currentHeight}). Resizing canvas.`,
      );
      this.#canvasElement.width = currentWidth;
      this.#canvasElement.height = currentHeight;
    }

    const context = this.#canvasElement.getContext("2d");

    context.drawImage(this.#videoElement, 0, 0, currentWidth, currentHeight);

    return new Promise((resolve) => {
      this.#canvasElement.toBlob(
        (blob) => {
          if (blob) {
            console.log(
              `Picture taken: ${options.type}, size: ${Math.round(
                blob.size / 1024,
              )} KB`,
            );
            resolve(blob);
          } else {
            console.error("Failed to create blob from canvas.");
            resolve(null);
          }
        },
        options.type,
        options.quality,
      );
    });
  }
}

export default Camera;
