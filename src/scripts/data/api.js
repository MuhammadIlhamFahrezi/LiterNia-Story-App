import CONFIG from "../config";
import Auth from "../utils/auth";

const API_ENDPOINT = {
  REGISTER: `${CONFIG.BASE_URL}/register`,
  LOGIN: `${CONFIG.BASE_URL}/login`,
  STORIES: `${CONFIG.BASE_URL}/stories`,
  DETAIL_STORY: (id) => `${CONFIG.BASE_URL}/stories/${id}`,
  ADD_STORY: `${CONFIG.BASE_URL}/stories`,
  SUBSCRIBE: `${CONFIG.BASE_URL}/notifications/subscribe`,
};

const fetchWithAuth = async (url, options = {}) => {
  const token = Auth.getToken();
  const headers = {
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData)) {
    if (!headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
  } else {
    delete headers["Content-Type"];
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (
      response.status === 204 ||
      response.headers.get("content-length") === "0"
    ) {
      return null;
    }

    const responseData = await response.json();

    if (!response.ok) {
      const errorMessage =
        responseData?.message || `HTTP error! status: ${response.status}`;
      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = responseData;
      throw error;
    }

    return responseData;
  } catch (error) {
    console.error("Fetch error:", error);
    throw error;
  }
};

const StoryAPI = {
  async register({ name, email, password }) {
    const response = await fetchWithAuth(API_ENDPOINT.REGISTER, {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response;
  },

  async login({ email, password }) {
    const response = await fetchWithAuth(API_ENDPOINT.LOGIN, {
      method: "POST",
      body: JSON.stringify({ email, password }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response || !response.loginResult) {
      throw new Error("Login response invalid");
    }
    return response.loginResult;
  },

  async ambilSemuaCerita(page = 1, size = 8, location = 0) {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
      location: location.toString(),
    });
    const endpoint = `${API_ENDPOINT.STORIES}?${params.toString()}`;

    const response = await fetchWithAuth(endpoint);

    if (response.error || !response.listStory) {
      console.error(
        "API Error or listStory missing in ambilSemuaCerita:",
        response
      );
      return [];
    }
    return response.listStory;
  },

  async ambilDetailCerita(id) {
    if (!id) throw new Error("Story ID is required");
    const response = await fetchWithAuth(API_ENDPOINT.DETAIL_STORY(id));

    if (response.error || !response.story) {
      console.error(
        "API Error or story missing in ambilDetailCerita:",
        response
      );
      throw new Error(response.message || "Failed to fetch story detail.");
    }
    return response.story;
  },

  async tambahCeritaBaru(formData) {
    const response = await fetchWithAuth(API_ENDPOINT.ADD_STORY, {
      method: "POST",
      body: formData,
    });

    if (response.error) {
      console.error("API Error in tambahCeritaBaru:", response);
      throw new Error(response.message || "Failed to add new story.");
    }
    return response;
  },

  async subscribeNotification(subscription) {
    const { endpoint, keys } = subscription.toJSON();

    const response = await fetchWithAuth(API_ENDPOINT.SUBSCRIBE, {
      method: "POST",
      body: JSON.stringify({
        endpoint: endpoint,
        keys: {
          p256dh: keys.p256dh,
          auth: keys.auth,
        },
      }),
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response;
  },

  async unsubscribeNotification(endpoint) {
    const response = await fetchWithAuth(API_ENDPOINT.SUBSCRIBE, {
      method: "DELETE",
      body: JSON.stringify({ endpoint }),
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response;
  },
};

export default StoryAPI;
