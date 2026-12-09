import { route } from "quasar/wrappers";
import { createRouter, createWebHistory } from "vue-router";
import routes from "./routes";

export default route(function () {
  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createWebHistory("/"),
  });

  Router.beforeEach((to, from, next) => {
    import("../stores/auth-store").then(({ useAuthStore }) => {
      const auth = useAuthStore();
      auth.restore();

      const requiresAuth = to.matched.some((r) => r.meta.requiresAuth);

      if (requiresAuth && !auth.isAuthenticated) {
        next({ name: "login", query: { redirect: to.fullPath } });
      } else if (to.name === "login" && auth.isAuthenticated) {
        next({ name: "dashboard" });
      } else {
        next();
      }
    });
  });

  return Router;
});
