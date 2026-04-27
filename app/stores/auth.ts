import { defineStore } from "pinia";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    adminToken: "" as string
  }),
  getters: {
    isLoggedIn: (state) => Boolean(state.adminToken)
  },
  actions: {
    hydrateFromStorage() {
      if (!import.meta.client) return;
      const token = localStorage.getItem("admin_token") || "";
      this.adminToken = token;
    },
    setToken(token: string) {
      this.adminToken = token;
      if (import.meta.client) {
        localStorage.setItem("admin_token", token);
      }
    },
    logout() {
      this.adminToken = "";
      if (import.meta.client) {
        localStorage.removeItem("admin_token");
      }
    }
  },
  persist: false
});
