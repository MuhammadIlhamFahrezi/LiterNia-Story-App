import { createRegisterFormTemplate } from "../../templates";
import RegisterPresenter from "./register-presenter";
import StoryAPI from "../../data/api";

class RegisterPage {
  #presenter = null;
  #form = null;
  #nameInput = null;
  #emailInput = null;
  #passwordInput = null;
  #submitButton = null;
  #loadingIndicator = null;
  #errorMessage = null;
  #successMessage = null;
  #nameError = null;
  #emailError = null;
  #passwordError = null;
  #togglePasswordButton = null;

  async render() {
    return createRegisterFormTemplate();
  }

  async afterRender() {
    this.#presenter = new RegisterPresenter({
      view: this,
      model: StoryAPI,
    });

    this.#form = document.getElementById("register-form");
    this.#nameInput = document.getElementById("register-name");
    this.#emailInput = document.getElementById("register-email");
    this.#passwordInput = document.getElementById("register-password");
    this.#submitButton = this.#form.querySelector('button[type="submit"]');
    this.#loadingIndicator = document.getElementById("loading-indicator");
    this.#errorMessage = document.getElementById("error-message");
    this.#successMessage = document.getElementById("success-message");
    this.#nameError = document.getElementById("name-error");
    this.#emailError = document.getElementById("email-error");
    this.#passwordError = document.getElementById("password-error");
    this.#togglePasswordButton = document.querySelector(".toggle-password");

    this.#setupFormListener();
    this.#setupRealtimeValidation();
    this.#setupPasswordToggle();
    console.log("RegisterPage rendered and initialized");
  }

  _getFormData() {
    return {
      name: this.#nameInput.value,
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
      await this.#presenter.register(formData);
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

  #setupRealtimeValidation() {
    this.#nameInput.addEventListener("blur", () => {
      this.#validateName();
      this.#hideNameTooltip();
    });

    this.#emailInput.addEventListener("blur", () => {
      this.#validateEmail();
      this.#hideEmailTooltip();
    });

    this.#passwordInput.addEventListener("blur", () => {
      this.#validatePassword();
      this.#hidePasswordTooltip();
    });

    this.#nameInput.addEventListener("input", () => {
      if (this.#nameError.textContent) {
        this.#hideFieldError(this.#nameError, this.#nameInput);
      }
      this.#updateNameTooltip();
    });

    this.#emailInput.addEventListener("input", () => {
      if (this.#emailError.textContent) {
        this.#hideFieldError(this.#emailError, this.#emailInput);
      }
      this.#updateEmailTooltip();
    });

    this.#passwordInput.addEventListener("input", () => {
      if (this.#passwordError.textContent) {
        this.#hideFieldError(this.#passwordError, this.#passwordInput);
      }
      this.#updatePasswordTooltip();
    });

    this.#nameInput.addEventListener("focus", () => {
      this.#showNameTooltip();
    });

    this.#emailInput.addEventListener("focus", () => {
      this.#showEmailTooltip();
    });

    this.#passwordInput.addEventListener("focus", () => {
      this.#showPasswordTooltip();
    });
  }

  #showNameTooltip() {
    const tooltip = document.getElementById("name-tooltip");
    if (tooltip) {
      tooltip.style.display = "block";
      this.#updateNameTooltip();
    }
  }

  #hideNameTooltip() {
    const tooltip = document.getElementById("name-tooltip");
    if (tooltip) {
      tooltip.style.display = "none";
    }
  }

  #updateNameTooltip() {
    const name = this.#nameInput.value.trim();

    const notEmpty = document.getElementById("req-name-not-empty");
    const minLength = document.getElementById("req-name-length");

    if (notEmpty) {
      if (name.length > 0) {
        notEmpty.classList.add("valid");
        notEmpty.classList.remove("invalid");
      } else {
        notEmpty.classList.add("invalid");
        notEmpty.classList.remove("valid");
      }
    }

    if (minLength) {
      if (name.length >= 3) {
        minLength.classList.add("valid");
        minLength.classList.remove("invalid");
      } else {
        minLength.classList.add("invalid");
        minLength.classList.remove("valid");
      }
    }
  }

  #showEmailTooltip() {
    const tooltip = document.getElementById("email-tooltip");
    if (tooltip) {
      tooltip.style.display = "block";
      this.#updateEmailTooltip();
    }
  }

  #hideEmailTooltip() {
    const tooltip = document.getElementById("email-tooltip");
    if (tooltip) {
      tooltip.style.display = "none";
    }
  }

  #updateEmailTooltip() {
    const email = this.#emailInput.value.trim();

    const notEmpty = document.getElementById("req-email-not-empty");
    const hasAt = document.getElementById("req-email-at");
    const hasDomain = document.getElementById("req-email-domain");
    const validFormat = document.getElementById("req-email-format");

    if (notEmpty) {
      if (email.length > 0) {
        notEmpty.classList.add("valid");
        notEmpty.classList.remove("invalid");
      } else {
        notEmpty.classList.add("invalid");
        notEmpty.classList.remove("valid");
      }
    }

    if (hasAt) {
      if (email.includes("@")) {
        hasAt.classList.add("valid");
        hasAt.classList.remove("invalid");
      } else {
        hasAt.classList.add("invalid");
        hasAt.classList.remove("valid");
      }
    }

    if (hasDomain) {
      const parts = email.split("@");
      if (parts.length === 2 && parts[1].includes(".")) {
        hasDomain.classList.add("valid");
        hasDomain.classList.remove("invalid");
      } else {
        hasDomain.classList.add("invalid");
        hasDomain.classList.remove("valid");
      }
    }

    if (validFormat) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (emailRegex.test(email)) {
        validFormat.classList.add("valid");
        validFormat.classList.remove("invalid");
      } else {
        validFormat.classList.add("invalid");
        validFormat.classList.remove("valid");
      }
    }
  }

  #showPasswordTooltip() {
    const tooltip = document.getElementById("password-tooltip");
    if (tooltip) {
      tooltip.style.display = "block";
      this.#updatePasswordTooltip();
    }
  }

  #hidePasswordTooltip() {
    const tooltip = document.getElementById("password-tooltip");
    if (tooltip) {
      tooltip.style.display = "none";
    }
  }

  #updatePasswordTooltip() {
    const password = this.#passwordInput.value;

    const minLength = document.getElementById("req-length");
    const hasUpper = document.getElementById("req-upper");
    const hasLower = document.getElementById("req-lower");
    const hasNumber = document.getElementById("req-number");

    if (minLength) {
      if (password.length >= 8) {
        minLength.classList.add("valid");
        minLength.classList.remove("invalid");
      } else {
        minLength.classList.add("invalid");
        minLength.classList.remove("valid");
      }
    }

    if (hasUpper) {
      if (/[A-Z]/.test(password)) {
        hasUpper.classList.add("valid");
        hasUpper.classList.remove("invalid");
      } else {
        hasUpper.classList.add("invalid");
        hasUpper.classList.remove("valid");
      }
    }

    if (hasLower) {
      if (/[a-z]/.test(password)) {
        hasLower.classList.add("valid");
        hasLower.classList.remove("invalid");
      } else {
        hasLower.classList.add("invalid");
        hasLower.classList.remove("valid");
      }
    }

    if (hasNumber) {
      if (/[0-9]/.test(password)) {
        hasNumber.classList.add("valid");
        hasNumber.classList.remove("invalid");
      } else {
        hasNumber.classList.add("invalid");
        hasNumber.classList.remove("valid");
      }
    }
  }

  #validateName() {
    const name = this.#nameInput.value.trim();

    if (name.length === 0) {
      this.#showFieldError(
        this.#nameError,
        this.#nameInput,
        "Nama harus diisi."
      );
      return false;
    }

    if (name.length < 3) {
      this.#showFieldError(
        this.#nameError,
        this.#nameInput,
        "Nama minimal 3 karakter."
      );
      return false;
    }

    this.#hideFieldError(this.#nameError, this.#nameInput);
    return true;
  }

  #validateEmail() {
    const email = this.#emailInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email.length === 0) {
      this.#showFieldError(
        this.#emailError,
        this.#emailInput,
        "Email harus diisi."
      );
      return false;
    }

    if (!emailRegex.test(email)) {
      this.#showFieldError(
        this.#emailError,
        this.#emailInput,
        "Format email tidak valid."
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

    if (!/[A-Z]/.test(password)) {
      this.#showFieldError(
        this.#passwordError,
        this.#passwordInput,
        "Password harus mengandung minimal 1 huruf besar."
      );
      return false;
    }

    if (!/[a-z]/.test(password)) {
      this.#showFieldError(
        this.#passwordError,
        this.#passwordInput,
        "Password harus mengandung minimal 1 huruf kecil."
      );
      return false;
    }

    if (!/[0-9]/.test(password)) {
      this.#showFieldError(
        this.#passwordError,
        this.#passwordInput,
        "Password harus mengandung minimal 1 angka."
      );
      return false;
    }

    this.#hideFieldError(this.#passwordError, this.#passwordInput);
    return true;
  }

  #validateInputs() {
    const nameValid = this.#validateName();
    const emailValid = this.#validateEmail();
    const passwordValid = this.#validatePassword();

    return nameValid && emailValid && passwordValid;
  }

  #showFieldError(errorElement, inputElement, message) {
    errorElement.textContent = message;
    errorElement.style.display = "block";
    inputElement.classList.add("input-error");
  }

  #hideFieldError(errorElement, inputElement) {
    errorElement.textContent = "";
    errorElement.style.display = "none";
    inputElement.classList.remove("input-error");
  }

  showLoading() {
    this.#loadingIndicator.style.display = "block";
    this.#submitButton.disabled = true;
  }

  hideLoading() {
    this.#loadingIndicator.style.display = "none";
    this.#submitButton.disabled = false;
  }

  showSuccess(message) {
    this.#successMessage.innerText = message;
    this.#successMessage.style.display = "block";
  }

  showError(message) {
    this.#errorMessage.innerText =
      message || "Registrasi gagal. Silakan coba lagi.";
    this.#errorMessage.style.display = "block";
  }

  #hideFeedback() {
    this.#errorMessage.style.display = "none";
    this.#successMessage.style.display = "none";
  }

  clearForm() {
    this.#form.reset();
    this.#hideFieldError(this.#nameError, this.#nameInput);
    this.#hideFieldError(this.#emailError, this.#emailInput);
    this.#hideFieldError(this.#passwordError, this.#passwordInput);
  }

  navigateToLogin() {
    window.location.hash = "#/login";
  }

  destroy() {
    console.log("RegisterPage destroyed");
  }
}

export default RegisterPage;
