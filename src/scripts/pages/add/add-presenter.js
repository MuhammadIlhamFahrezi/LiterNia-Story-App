import StoryAPI from "../../data/api";
import Swal from "sweetalert2";
import DatabaseHelper from "../../utils/db";

class AddPresenter {
  #view = null;
  #model = null;

  constructor({ view, model = StoryAPI }) {
    this.#view = view;
    this.#model = model;
  }

  async #convertFormDataToObject(formData) {
    const storyObject = {
      description: formData.get("description"),
      photo: formData.get("photo"),
      lat: parseFloat(formData.get("lat")),
      lon: parseFloat(formData.get("lon")),
      id: `offline_${new Date().getTime()}`,
    };
    return storyObject;
  }

  async addStory(formData) {
    this.#view.showLoading();
    try {
      if (!navigator.onLine) {
        throw new Error(
          "Anda sedang offline. Cerita akan disimpan di antrian."
        );
      }

      const photo = formData.get("photo");
      if (!photo || photo.size === 0) {
        throw new Error("Gambar cerita wajib diisi.");
      }
      if (photo.size > 1000000) {
        throw new Error("Ukuran gambar tidak boleh lebih dari 1MB.");
      }

      const response = await this.#model.tambahCeritaBaru(formData);
      console.log("Add story successful:", response);

      this.#view.clearForm();

      await Swal.fire({
        icon: "success",
        title: "Cerita Berhasil Ditambahkan!",
        text: "Cerita Anda telah berhasil dipublikasikan. Anda akan diarahkan ke halaman Stories.",
        timer: 2500,
        timerProgressBar: true,
        showConfirmButton: false,
        willClose: () => {
          this.#view.navigateToStories();
        },
      });
    } catch (error) {
      console.error("Add story failed:", error);

      if (!navigator.onLine || error.message.includes("Failed to fetch")) {
        try {
          const storyObject = await this.#convertFormDataToObject(formData);
          await DatabaseHelper.addStoryToQueue(storyObject);

          this.#view.clearForm();
          await Swal.fire({
            icon: "info",
            title: "Anda Sedang Offline",
            text: "Cerita Anda telah disimpan di antrian. Kami akan menguploadnya secara otomatis saat Anda kembali online.",
            confirmButtonText: "Lihat Antrian",
            cancelButtonText: "OK",
            showCancelButton: true,
            confirmButtonColor: "#016b61",
          }).then((result) => {
            if (result.isConfirmed) {
              this.#view.navigateToQueue();
            } else {
              this.#view.navigateToStories();
            }
          });
        } catch (dbError) {
          console.error("Gagal menyimpan ke IndexedDB:", dbError);
          await Swal.fire({
            icon: "error",
            title: "Gagal Menyimpan Offline",
            text: `Gagal menyimpan cerita ke antrian offline: ${dbError.message}`,
            confirmButtonColor: "#016b61",
          });
        }
      } else {
        await Swal.fire({
          icon: "error",
          title: "Gagal Menambahkan Cerita",
          text:
            error.message ||
            "Terjadi kesalahan saat menambahkan cerita. Silakan coba lagi.",
          confirmButtonText: "OK",
          confirmButtonColor: "#016b61",
        });
      }
    } finally {
      this.#view.hideLoading();
    }
  }
}

export default AddPresenter;
