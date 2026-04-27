import axios from "axios";
import { useAuthStore } from "~/stores/auth";

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();
  if (!config.public.apiBaseUrl) {
    throw new Error("NUXT_PUBLIC_API_BASE_URL belum diset. Isi env sebelum menjalankan aplikasi.");
  }

  const auth = useAuthStore();
  auth.hydrateFromStorage();

  const api = axios.create({
    baseURL: config.public.apiBaseUrl
  });

  api.interceptors.request.use((request) => {
    const isAdminRequest = request.url?.startsWith("/admin");
    if (isAdminRequest && auth.adminToken) {
      request.headers.Authorization = `Bearer ${auth.adminToken}`;
    }
    return request;
  });

  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error?.response?.status === 401 && error?.config?.url?.startsWith("/admin")) {
        auth.logout();
        return navigateTo("/admin/login");
      }
      return Promise.reject(error);
    }
  );

  return {
    provide: {
      api
    }
  };
});
