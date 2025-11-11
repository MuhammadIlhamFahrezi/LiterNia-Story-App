import Swal from "sweetalert2";

class LoginPresenter {
  #view = null;
  #model = null;
  #authUtil = null;

  constructor({ view, model, authUtil }) {
    this.#view = view;
    this.#model = model;
    this.#authUtil = authUtil;
  }

  async login({ email, password }) {
    this.#view.showLoading();
    try {
      const loginResult = await this.#model.login({ email, password });
      if (loginResult && loginResult.token) {
        this.#authUtil.setToken(loginResult.token);
        console.log("Login successful:", loginResult);

        await Swal.fire({
          icon: "success",
          title: "Login Berhasil!",
          text: `Selamat datang kembali, ${loginResult.name || "Pengguna"}! Anda akan diarahkan ke halaman Stories.`,
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false,
          willClose: () => {
            this.#view.navigateToHome();
          },
        });
      } else {
        throw new Error("Login response invalid.");
      }
    } catch (error) {
      console.error("Login failed:", error);

      await Swal.fire({
        icon: "error",
        title: "Login Gagal",
        text:
          error.message ||
          "Terjadi kesalahan saat login. Periksa kembali email dan password Anda.",
        confirmButtonText: "OK",
        confirmButtonColor: "#016b61",
      });
    } finally {
      this.#view.hideLoading();
    }
  }
}

export default LoginPresenter;
