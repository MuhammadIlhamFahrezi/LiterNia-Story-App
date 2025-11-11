import Swal from "sweetalert2";

class RegisterPresenter {
  #view = null;
  #model = null;

  constructor({ view, model }) {
    this.#view = view;
    this.#model = model;
  }

  async register({ name, email, password }) {
    this.#view.showLoading();
    try {
      const response = await this.#model.register({ name, email, password });
      console.log("Registration successful:", response);

      this.#view.clearForm();

      await Swal.fire({
        icon: "success",
        title: "Registrasi Berhasil!",
        text: `Selamat ${name}! Akun Anda telah berhasil dibuat. Silakan login untuk melanjutkan.`,
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false,
        willClose: () => {
          this.#view.navigateToLogin();
        },
      });
    } catch (error) {
      console.error("Registration failed:", error);

      await Swal.fire({
        icon: "error",
        title: "Registrasi Gagal",
        text:
          error.message ||
          "Terjadi kesalahan saat registrasi. Pastikan email belum terdaftar dan semua data sudah benar.",
        confirmButtonText: "OK",
        confirmButtonColor: "#016b61",
      });
    } finally {
      this.#view.hideLoading();
    }
  }
}

export default RegisterPresenter;
