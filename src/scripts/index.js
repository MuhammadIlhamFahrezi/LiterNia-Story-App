import "regenerator-runtime";
import "../styles/styles.css";
import App from "./pages/app";

const swRegister = async () => {
  if (!("serviceWorker" in navigator)) {
    console.log("Service Worker not supported in the browser");
    return;
  }

  try {
    const registration = await navigator.serviceWorker.register("./sw.js");
    console.log("Service Worker registered successfully:", registration);
  } catch (error) {
    console.error("Service Worker registration failed:", error);
  }
};

const app = new App({
  header: document.querySelector(".app-header"),
  mainContent: document.querySelector(".main-content"),
  footer: document.querySelector(".app-footer"),
  navigationDrawer: document.getElementById("navigation-drawer"),
});

window.addEventListener("hashchange", async () => {
  await app.renderPage();
});

window.addEventListener("load", async () => {
  await app.renderPage();
  await swRegister();
});
