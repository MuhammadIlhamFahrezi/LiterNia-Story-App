import routes from "../routes/routes";
import {
  getActiveRoute,
  parseActiveUrlParams,
  getActivePathname,
} from "../routes/url-parser";
import Auth from "../utils/auth";
import {
  createHeaderTemplate,
  createNavBarTemplate,
  createFooterTemplate,
} from "../templates";
import { transitionHelper } from "../utils/index";
import Camera from "../utils/camera";
import Swal from "sweetalert2";
import NotificationHelper from "../utils/notification-helper";
import DatabaseHelper from "../utils/db";
import StoryAPI from "../data/api";

class App {
  #header = null;
  #mainContent = null;
  #footer = null;
  #drawerButton = null;
  #navigationDrawer = null;
  #currentPage = null;
  #currentPath = null;

  constructor({ header, mainContent, footer, navigationDrawer, drawerButton }) {
    this.#header = header;
    this.#mainContent = mainContent;
    this.#footer = footer;
    this.#navigationDrawer = navigationDrawer;

    this._initialAppShell();
    this._setupAuthChangeListener();
    this.#currentPath = getActivePathname();
    this._setupSyncManager();
  }

  _initialAppShell() {
    this.#header.innerHTML = createHeaderTemplate();
    this.#footer.innerHTML = createFooterTemplate();
    this.#drawerButton = document.getElementById("drawer-button");
    this._setupDrawer();
    this._renderNavBar();
  }

  _setupDrawer() {
    const drawerButton = this.#drawerButton;
    const navigationDrawer = this.#navigationDrawer;

    if (drawerButton) {
      drawerButton.addEventListener("click", (event) => {
        event.stopPropagation();
        navigationDrawer.classList.toggle("sidebar-open");
      });
    }

    navigationDrawer.addEventListener("click", async (event) => {
      if (event.target.tagName === "A" || event.target.closest("a")) {
        navigationDrawer.classList.remove("sidebar-open");
      }

      const logoutButton =
        event.target.id === "tombol-keluar"
          ? event.target
          : event.target.closest("#tombol-keluar");
      if (logoutButton) {
        event.preventDefault();

        const result = await Swal.fire({
          icon: "warning",
          title: "Konfirmasi Logout",
          text: "Apakah Anda yakin ingin keluar dari akun Anda?",
          showCancelButton: true,
          confirmButtonText: "Ya, Keluar",
          cancelButtonText: "Batal",
          confirmButtonColor: "#016b61",
          cancelButtonColor: "#6c757d",
          reverseButtons: true,
          customClass: {
            popup: "swal-popup-logout",
            confirmButton: "swal-button-equal",
            cancelButton: "swal-button-equal",
          },
          buttonsStyling: false,
        });

        if (result.isConfirmed) {
          Auth.logout();
          this._renderNavBar();
          navigationDrawer.classList.remove("sidebar-open");

          await Swal.fire({
            icon: "success",
            title: "Berhasil Logout",
            text: "Anda telah berhasil keluar dari akun.",
            timer: 2000,
            timerProgressBar: true,
            showConfirmButton: false,
            customClass: {
              popup: "swal-popup-logout",
            },
            willClose: () => {
              window.location.hash = "#/login";
            },
          });
        }
      }
    });

    this._setupBodyClickListener();
  }

  _setupBodyClickListener() {
    document.body.addEventListener("click", (event) => {
      if (
        this.#navigationDrawer.classList.contains("sidebar-open") &&
        !this.#navigationDrawer.contains(event.target) &&
        !this.#drawerButton.contains(event.target)
      ) {
        this.#navigationDrawer.classList.remove("sidebar-open");
      }
    });

    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        this.#navigationDrawer.classList.contains("sidebar-open")
      ) {
        this.#navigationDrawer.classList.remove("sidebar-open");
      }
    });
  }

  _renderNavBar() {
    const isLoggedIn = Auth.isLoggedIn();
    this.#navigationDrawer.innerHTML = createNavBarTemplate(isLoggedIn);
    this._attachCloseButtonListener();

    if (isLoggedIn) {
      NotificationHelper.init();
    }
  }

  _attachCloseButtonListener() {
    const closeButton =
      this.#navigationDrawer.querySelector(".tombol-tutup-menu");
    if (closeButton) {
      const newCloseButton = closeButton.cloneNode(true);
      closeButton.parentNode.replaceChild(newCloseButton, closeButton);

      newCloseButton.addEventListener("click", (event) => {
        event.stopPropagation();
        this.#navigationDrawer.classList.remove("sidebar-open");
      });
    }
  }

  _setupAuthChangeListener() {
    window.addEventListener("auth-change", () => {
      this._renderNavBar();
    });
  }

  _setupSyncManager() {
    if (navigator.onLine && Auth.isLoggedIn()) {
      console.log("Online on load, checking for queue...");
      this._syncOfflineStories();
    }

    window.addEventListener("online", () => {
      if (Auth.isLoggedIn()) {
        console.log("Device back online, checking for queue...");
        this._syncOfflineStories();
      }
    });

    window.addEventListener("auth-change", () => {
      if (navigator.onLine && Auth.isLoggedIn()) {
        console.log("User logged in, checking for queue...");
        this._syncOfflineStories();
      }
    });
  }

  async _syncOfflineStories() {
    const stories = await DatabaseHelper.getAllQueuedStories();
    if (stories.length === 0) {
      console.log("Sync Manager: Tidak ada antrian untuk disinkronkan.");
      return;
    }

    console.log(`Sync Manager: Menemukan ${stories.length} cerita di antrian.`);

    const toast = Swal.fire({
      title: "Sinkronisasi...",
      text: `Mengupload ${stories.length} cerita dari antrian...`,
      icon: "info",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    let successCount = 0;
    let failCount = 0;

    for (const story of stories) {
      try {
        const formData = new FormData();
        formData.append("description", story.description);
        formData.append("photo", story.photo);
        formData.append("lat", story.lat);
        formData.append("lon", story.lon);

        await StoryAPI.tambahCeritaBaru(formData);
        await DatabaseHelper.deleteQueuedStory(story.id);
        successCount++;
        console.log(`Sync Manager: Berhasil upload cerita ${story.id}`);
      } catch (e) {
        console.error(`Sync Manager: Gagal upload cerita ${story.id}`, e);
        failCount++;
      }
    }

    toast.close();

    if (successCount > 0) {
      await Swal.fire({
        icon: "success",
        title: "Sinkronisasi Selesai",
        text: `${successCount} cerita berhasil di-upload. ${
          failCount > 0 ? `${failCount} gagal dan tetap di antrian.` : ""
        }`,
        timer: 2500,
        showConfirmButton: false,
      });
      window.dispatchEvent(new CustomEvent("queue-updated"));
    }
  }

  async renderPage() {
    Camera.stopAllStreams();

    if (this.#currentPage && typeof this.#currentPage.destroy === "function") {
      try {
        await this.#currentPage.destroy();
      } catch (error) {
        console.error("Error destroying previous page:", error);
      }
    }

    const currentActiveRoute = getActiveRoute();
    const params = parseActiveUrlParams();

    const PageComponentPromiseFunction = routes[currentActiveRoute];

    if (!PageComponentPromiseFunction) {
      window.location.hash = "#/";
      return;
    }

    let PageComponentModule;
    try {
      PageComponentModule = await PageComponentPromiseFunction();
    } catch (error) {
      console.error("Failed to dynamically import page component:", error);
      window.location.hash = "#/";
      return;
    }

    const PageComponent = PageComponentModule.default;

    const protectedRoutes = ["/add", "/stories", "/detail/:id", "/queue"];
    const authRoutes = ["/login", "/register"];
    const isProtectedRoute = protectedRoutes.some((route) => {
      if (route.includes(":id")) {
        const baseRoute = route.split("/:id")[0];
        return currentActiveRoute.startsWith(baseRoute + "/");
      }
      return currentActiveRoute === route;
    });
    const isAuthRoute = authRoutes.includes(currentActiveRoute);
    const isLoggedIn = Auth.isLoggedIn();

    if (isProtectedRoute && !isLoggedIn) {
      window.location.hash = "#/login";
      return;
    }

    if (isAuthRoute && isLoggedIn) {
      window.location.hash = "#/stories";
      return;
    }

    this.#currentPage = new PageComponent(params);

    const navigationType = this._getNavigationType();
    let targetThumbnail = null;

    if (navigationType === "list-to-detail") {
      const parsedPathname = parseActiveUrlParams();
      if (parsedPathname.id) {
        targetThumbnail = document.querySelector(
          `.kartu-cerita[data-story-id="${parsedPathname.id}"] .gambar-kartu`
        );
        if (targetThumbnail) {
          targetThumbnail.style.viewTransitionName = "story-image";
        }
      }
    }

    const transition = transitionHelper({
      updateDOM: async () => {
        this.#mainContent.setAttribute("tabindex", "-1");
        this.#mainContent.innerHTML = await this.#currentPage.render();
        await this.#currentPage.afterRender();
        this.#mainContent.focus({ preventScroll: true });

        if (navigationType === "detail-to-list") {
          const previousParams = this._parsePath(this.#currentPath);
          if (previousParams.id) {
            targetThumbnail = document.querySelector(
              `.kartu-cerita[data-story-id="${previousParams.id}"] .gambar-kartu`
            );
            if (targetThumbnail) {
              targetThumbnail.style.viewTransitionName = "story-image";
            }
          }
        }
      },
    });

    try {
      await transition.finished;

      if (targetThumbnail) {
        targetThumbnail.style.viewTransitionName = "";
      }

      this.#currentPath = getActivePathname();
    } catch (error) {
      if (
        !this.#mainContent.innerHTML ||
        this.#mainContent.innerHTML === "<div>Redirecting...</div>"
      ) {
        this.#mainContent.setAttribute("tabindex", "-1");
        this.#mainContent.innerHTML = await this.#currentPage.render();
        await this.#currentPage.afterRender();
        this.#mainContent.focus({ preventScroll: true });
      }
      this.#currentPath = getActivePathname();
    } finally {
      const tempThumbnail = document.querySelector(
        '[style*="view-transition-name: story-image"]'
      );
      if (tempThumbnail && !tempThumbnail.closest(".detail-cerita")) {
        tempThumbnail.style.viewTransitionName = "";
      }
    }
  }

  _getNavigationType() {
    const fromPath = this.#currentPath || "/";
    const toPath = getActivePathname();

    const fromParams = this._parsePath(fromPath);
    const toParams = this._parsePath(toPath);

    const listRoutePattern = "/stories";
    const detailRoutePattern = "/detail/:id";

    const fromRoutePatternMatch = this._getRoutePattern(fromParams);
    const toRoutePatternMatch = this._getRoutePattern(toParams);

    if (
      fromRoutePatternMatch === listRoutePattern &&
      toRoutePatternMatch === detailRoutePattern
    ) {
      return "list-to-detail";
    }
    if (
      fromRoutePatternMatch === detailRoutePattern &&
      toRoutePatternMatch === listRoutePattern
    ) {
      return "detail-to-list";
    }

    return null;
  }

  _parsePath(path) {
    const splitUrl = path.split("/");
    return {
      resource: splitUrl[1] || null,
      id: splitUrl[2] || null,
      verb: splitUrl[3] || null,
    };
  }

  _getRoutePattern(params) {
    let pattern = "";
    if (params.resource) {
      pattern += `/${params.resource}`;
    }
    if (params.id) {
      pattern += "/:id";
    }
    if (params.verb) {
      pattern += `/${params.verb}`;
    }
    return pattern || "/";
  }
}

export default App;