const routes = {
  "/": () => import("../pages/home/home-page"),

  "/stories": () => import("../pages/stories/stories-page"),
  "/detail/:id": () => import("../pages/detail/detail-page"),
  "/add": () => import("../pages/add/add-page"),
  "/login": () => import("../pages/login/login-page"),
  "/register": () => import("../pages/register/register-page"),
  "/about": () => import("../pages/about/about-page"),
  "/queue": () => import("../pages/queue/queue-page"),
  "/bookmarks": () => import("../pages/bookmarks/bookmarks-page"),
};

export default routes;