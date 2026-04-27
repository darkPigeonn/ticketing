export default defineNuxtConfig({
  srcDir: "app/",
  modules: ["@pinia/nuxt", "@nuxtjs/tailwindcss"],
  css: ["~/assets/css/main.css"],
  runtimeConfig: {
    public: {
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL || ""
    }
  },
  routeRules: {
    "/admin/**": { ssr: false }
  },
  compatibilityDate: "2025-01-01",
  devtools: { enabled: true }
});
