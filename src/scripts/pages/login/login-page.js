import { createLoginFormTemplate } from "../../templates";
import LoginPresenter from "./login-presenter";
import StoryAPI from "../../data/api";
import Auth from "../../utils/auth";

class LoginPage {
  #presenter = null;
  #form = null;
  #emailInput = null;
  #passwordInput = null;
  #submitButton = null;
  #loadingIndicator = null;
  #errorMessage = null;
  #emailError = null;
  #passwordError = null;
  #togglePasswordButton = null;

  async render() {
    if (Auth.isLoggedIn()) {
      window.location.hash = "#/stories";
      return "<div>Redirecting...</div>";
    }
    return createLoginFormTemplate();
  }

  async afterRender() {
    if (Auth.isLoggedIn()) {
      return;
    }

    this.#presenter = new LoginPresenter({
      view: this,
      model: StoryAPI,
      authUtil: Auth,
    });

    this.#form = document.getElementById("login-form");
    this.#emailInput = document.getElementById("login-email");
    this.#passwordInput = document.getElementById("login-password");
    this.#submitButton = this.#form.querySelector('button[type="submit"]');
    this.#loadingIndicator = document.getElementById("loading-indicator");
    this.#errorMessage = document.getElementById("error-message");
    this.#emailError = document.getElementById("email-error");
    this.#passwordError = document.getElementById("password-error");
    this.#togglePasswordButton = document.querySelector(".toggle-password");

    if (this.#form) {
      this.#setupFormListener();
      this.#setupSimpleValidation();
      this.#setupPasswordToggle();
    }
  }

  _getFormData() {
    return {
      email: this.#emailInput.value,
      password: this.#passwordInput.value,
    };
  }

  #setupFormListener() {
    this.#form.addEventListener("submit", async (event) => {
      event.preventDefault();
      this.#hideFeedback();

      if (!this.#validateInputs()) {
        this.showError(
          "Mohon perbaiki kesalahan pada form sebelum melanjutkan."
        );
        return;
      }

      const formData = this._getFormData();
      await this.#presenter.login(formData);
    });
  }

  #setupPasswordToggle() {
    if (this.#togglePasswordButton && this.#passwordInput) {
      this.#togglePasswordButton.addEventListener("click", () => {
        const type = this.#passwordInput.getAttribute("type");
        if (type === "password") {
          this.#passwordInput.setAttribute("type", "text");
          this.#togglePasswordButton.innerHTML =
            '<i class="fa-solid fa-eye-slash" aria-hidden="true"></i>';
          this.#togglePasswordButton.setAttribute(
            "aria-label",
            "Sembunyikan password"
          );
        } else {
          this.#passwordInput.setAttribute("type", "password");
          this.#togglePasswordButton.innerHTML =
            '<i class="fa-solid fa-eye" aria-hidden="true"></i>';
          this.#togglePasswordButton.setAttribute(
            "aria-label",
            "Tampilkan password"
          );
        }
      });
    }
  }

  #setupSimpleValidation() {
    this.#emailInput.addEventListener("blur", () => this.#validateEmail());
    this.#passwordInput.addEventListener("blur", () => this.#validatePassword());

    this.#emailInput.addEventListener("input", () => {
      if (this.#emailError.textContent) {
        this.#hideFieldError(this.#emailError, this.#emailInput);
      }
    });

    this.#passwordInput.addEventListener("input", () => {
      if (this.#passwordError.textContent) {
        this.#hideFieldError(this.#passwordError, this.#passwordInput);
      }
    });
  }

  #validateEmail() {
    const email = this.#emailInput.value.trim();

    if (email.length === 0) {
      this.#showFieldError(
        this.#emailError,
        this.#emailInput,
        "Email harus diisi."
      );
      return false;
    }

    if (!email.includes("@")) {
      this.#showFieldError(
        this.#emailError,
        this.#emailInput,
        "Email harus mengandung karakter @."
      );
      return false;
    }

    this.#hideFieldError(this.#emailError, this.#emailInput);
    return true;
  }

  #validatePassword() {
    const password = this.#passwordInput.value;

    if (password.length === 0) {
      this.#showFieldError(
        this.#passwordError,
        this.#passwordInput,
        "Password harus diisi."
      );
      return false;
    }

    if (password.length < 8) {
      this.#showFieldError(
        this.#passwordError,
        this.#passwordInput,
        "Password minimal 8 karakter."
      );
      return false;
    }

    this.#hideFieldError(this.#passwordError, this.#passwordInput);
    return true;
  }

  #validateInputs() {
    const emailValid = this.#validateEmail();
    const passwordValid = this.#validatePassword();
    return emailValid && passwordValid;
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

  showLoading() {
    this.#loadingIndicator.style.display = "block";
    this.#submitButton.disabled = true;
  }

  hideLoading() {
    this.#loadingIndicator.style.display = "none";
    this.#submitButton.disabled = false;
  }

  showError(message) {
    this.#errorMessage.innerText =
      message || "Login gagal. Periksa kembali email dan password Anda.";
    this.#errorMessage.style.display = "block";
  }

  #hideFeedback() {
    this.#errorMessage.style.display = "none";
  }

  navigateToHome() {
    window.dispatchEvent(new Event("auth-change"));
    window.location.hash = "#/stories";
  }

  destroy() {}
}

export default LoginPage;