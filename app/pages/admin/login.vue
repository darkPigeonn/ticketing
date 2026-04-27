<script setup lang="ts">
import { useAuthStore } from "~/stores/auth";
import { getApiErrorMessage, isSchemaValidationError } from "~/utils/api-error";

definePageMeta({
  layout: "default"
});

const auth = useAuthStore();
const router = useRouter();
const adminService = useAdminService();

const email = ref("");
const password = ref("");
const loading = ref(false);
const errorMessage = ref("");
const fieldErrors = reactive({
  email: "",
  password: ""
});

async function login() {
  if (!email.value || !password.value) return;
  loading.value = true;
  errorMessage.value = "";
  fieldErrors.email = "";
  fieldErrors.password = "";
  try {
    const result = await adminService.login(email.value, password.value);
    auth.setToken(result.token);
    router.push("/admin");
  } catch (error) {
    if (isSchemaValidationError(error)) {
      if (error.fieldErrors.email) fieldErrors.email = error.fieldErrors.email;
      if (error.fieldErrors.password) fieldErrors.password = error.fieldErrors.password;
    }
    errorMessage.value = getApiErrorMessage(error, "Login gagal. Periksa email/password.");
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <section class="mx-auto flex min-h-screen max-w-md items-center p-4">
    <div class="w-full rounded-2xl bg-white p-6 shadow-sm">
      <h1 class="mb-4 text-xl font-bold">Admin Login</h1>
      <div class="space-y-3">
        <input v-model="email" class="w-full rounded-lg border px-3 py-2" type="email" placeholder="Email Admin" />
        <p v-if="fieldErrors.email" class="text-xs text-red-600">{{ fieldErrors.email }}</p>
        <input v-model="password" class="w-full rounded-lg border px-3 py-2" type="password" placeholder="Password" />
        <p v-if="fieldErrors.password" class="text-xs text-red-600">{{ fieldErrors.password }}</p>
        <button class="w-full rounded-lg bg-slate-900 py-2 text-sm text-white" :disabled="loading" @click="login">
          {{ loading ? "Memproses..." : "Masuk" }}
        </button>
        <p v-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>
      </div>
    </div>
  </section>
</template>
