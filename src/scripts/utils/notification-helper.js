import StoryAPI from "../data/api";
import CONFIG from "../config";
import Swal from "sweetalert2";

const urlBase64ToUint8Array = (base64String) => {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

const NotificationHelper = {
  async _checkPermission() {
    const status = await Notification.requestPermission();
    if (status === "denied") {
      Swal.fire({
        icon: "error",
        title: "Akses Ditolak",
        text: "Anda telah menolak izin notifikasi. Anda bisa mengaktifkannya manual di pengaturan browser.",
        confirmButtonColor: "#016b61",
      });
      return false;
    }
    if (status === "default") {
      Swal.fire({
        icon: "warning",
        title: "Izin Dibutuhkan",
        text: "Anda menutup kotak dialog izin. Notifikasi tidak dapat diaktifkan.",
        confirmButtonColor: "#016b61",
      });
      return false;
    }
    return true;
  },

  async _subscribePushNotification() {
    const permissionGranted = await this._checkPermission();
    if (!permissionGranted) return;

    const registration = await navigator.serviceWorker.ready;
    let pushSubscription = await registration.pushManager.getSubscription();

    if (!pushSubscription) {
      try {
        const vapidPublicKey = CONFIG.VAPID_PUBLIC_KEY;
        const convertedVapidKey = urlBase64ToUint8Array(vapidPublicKey);

        pushSubscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: convertedVapidKey,
        });

        console.log("Subscribed to push notification:", pushSubscription);

        await StoryAPI.subscribeNotification(pushSubscription);

        Swal.fire({
          icon: "success",
          title: "Berhasil!",
          text: "Anda telah berlangganan notifikasi.",
          timer: 2000,
          showConfirmButton: false,
        });
      } catch (error) {
        console.error("Failed to subscribe:", error);
        await pushSubscription?.unsubscribe();
        Swal.fire({
          icon: "error",
          title: "Gagal",
          text: "Gagal berlangganan notifikasi. Silakan coba lagi.",
          confirmButtonColor: "#016b61",
        });
      }
    } else {
      console.log("User already subscribed.");
      Swal.fire({
        icon: "info",
        title: "Sudah Aktif",
        text: "Anda sudah berlangganan notifikasi.",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  },

  async _unsubscribePushNotification() {
    const registration = await navigator.serviceWorker.ready;
    const pushSubscription = await registration.pushManager.getSubscription();

    if (pushSubscription) {
      try {
        await StoryAPI.unsubscribeNotification(pushSubscription.endpoint);

        const unsubscribed = await pushSubscription.unsubscribe();
        if (unsubscribed) {
          console.log("Unsubscribed successfully.");
          Swal.fire({
            icon: "success",
            title: "Berhasil!",
            text: "Anda telah berhenti berlangganan notifikasi.",
            timer: 2000,
            showConfirmButton: false,
          });
        }
      } catch (error) {
        console.error("Failed to unsubscribe:", error);
        Swal.fire({
          icon: "error",
          title: "Gagal",
          text: "Gagal berhenti berlangganan. Silakan coba lagi.",
          confirmButtonColor: "#016b61",
        });
      }
    } else {
      console.log("Not subscribed.");
      Swal.fire({
        icon: "info",
        title: "Sudah Nonaktif",
        text: "Langganan notifikasi Anda memang sudah nonaktif.",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  },

  async _initToggleButton() {
    const toggleButton = document.getElementById("notification-toggle");
    if (!toggleButton) return;

    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();

    this._updateToggleButtonText(!!subscription);

    toggleButton.addEventListener("click", async () => {
      const currentSubscription =
        await registration.pushManager.getSubscription();
      if (currentSubscription) {
        await this._unsubscribePushNotification();
      } else {
        await this._subscribePushNotification();
      }
      const newSubscription = await registration.pushManager.getSubscription();
      this._updateToggleButtonText(!!newSubscription);
    });
  },

  _updateToggleButtonText(isSubscribed) {
    const toggleButton = document.getElementById("notification-toggle");
    if (toggleButton) {
      toggleButton.innerHTML = isSubscribed
        ? '<i class="fa-solid fa-bell-slash" aria-hidden="true"></i> Nonaktifkan Notifikasi'
        : '<i class="fa-solid fa-bell" aria-hidden="true"></i> Aktifkan Notifikasi';
      toggleButton.title = isSubscribed
        ? "Berhenti berlangganan notifikasi"
        : "Aktifkan notifikasi cerita baru";
    }
  },

  async init() {
    if (
      !("Notification" in window) ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in window)
    ) {
      console.warn("Push Notification not supported.");
      return;
    }

    await this._initToggleButton();
  },
};

export default NotificationHelper;
