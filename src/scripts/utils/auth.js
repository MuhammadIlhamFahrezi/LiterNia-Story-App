const ACCESS_TOKEN_KEY = "accessToken";

const Auth = {
  isLoggedIn() {
    return !!localStorage.getItem(ACCESS_TOKEN_KEY);
  },

  setToken(token) {
    if (typeof token !== "string") {
      console.error("Token must be a string");
      return;
    }
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  },

  getToken() {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },

  logout() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);

    console.log("User logged out");
  },
};

export default Auth;
