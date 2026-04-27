import { useAuthStore } from "~/stores/auth";

export default defineNuxtRouteMiddleware((to) => {
  if (!to.path.startsWith("/admin")) {
    return;
  }

  if (to.path === "/admin/login") {
    return;
  }

  const auth = useAuthStore();
  auth.hydrateFromStorage();
  if (!auth.isLoggedIn) {
    return navigateTo("/admin/login");
  }
});
