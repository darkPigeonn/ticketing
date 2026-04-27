<script setup lang="ts">
import type { CreateTicketPayload } from "~/types/api";
import { getApiErrorMessage, isSchemaValidationError } from "~/utils/api-error";

definePageMeta({
  layout: "admin",
  middleware: ["admin-auth"]
});

const adminService = useAdminService();
const form = reactive({
  name: "",
  category: "music",
  price: 0,
  stock: 0,
  poster: null as File | null
});

const preview = ref("");
const loading = ref(false);
const message = ref("");
const errorMessage = ref("");
const fieldErrors = reactive({
  name: "",
  category: "",
  price: "",
  stock: ""
});

function handleFile(event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0] || null;
  form.poster = file;
  if (file) {
    preview.value = URL.createObjectURL(file);
  }
}

async function submitTicket() {
  loading.value = true;
  message.value = "";
  errorMessage.value = "";
  fieldErrors.name = "";
  fieldErrors.category = "";
  fieldErrors.price = "";
  fieldErrors.stock = "";
  try {
    let posterUrl = "";
    if (form.poster) {
      const ext = form.poster.name.split(".").pop() || "jpg";
      const uploadMeta = await adminService.createPresign({
        fileName: form.poster.name,
        contentType: form.poster.type,
        folder: "tickets",
        extension: ext
      });
      await fetch(uploadMeta.uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": form.poster.type
        },
        body: form.poster
      });
      posterUrl = uploadMeta.fileUrl;
    }

    const payload: CreateTicketPayload = {
      name: form.name,
      category: form.category,
      price: form.price,
      stock: form.stock,
      posterUrl
    };
    await adminService.createTicket(payload);
    message.value = "Tiket baru berhasil disimpan.";
    form.name = "";
    form.category = "music";
    form.price = 0;
    form.stock = 0;
    form.poster = null;
    preview.value = "";
  } catch (error) {
    if (isSchemaValidationError(error)) {
      if (error.fieldErrors.name) fieldErrors.name = error.fieldErrors.name;
      if (error.fieldErrors.category) fieldErrors.category = error.fieldErrors.category;
      if (error.fieldErrors.price) fieldErrors.price = error.fieldErrors.price;
      if (error.fieldErrors.stock) fieldErrors.stock = error.fieldErrors.stock;
    }
    errorMessage.value = getApiErrorMessage(error, "Gagal menyimpan tiket.");
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <section class="rounded-2xl bg-white p-4 shadow-sm">
    <h2 class="mb-4 text-lg font-semibold">Manajemen Tiket</h2>
    <form class="grid gap-4 md:grid-cols-2" @submit.prevent="submitTicket">
      <div class="space-y-1 md:col-span-2">
        <label class="text-sm">Nama Event</label>
        <input v-model="form.name" class="w-full rounded-lg border px-3 py-2" type="text" required />
        <p v-if="fieldErrors.name" class="text-xs text-red-600">{{ fieldErrors.name }}</p>
      </div>

      <div class="space-y-1">
        <label class="text-sm">Kategori</label>
        <select v-model="form.category" class="w-full rounded-lg border px-3 py-2">
          <option value="music">Music</option>
          <option value="conference">Conference</option>
          <option value="workshop">Workshop</option>
        </select>
        <p v-if="fieldErrors.category" class="text-xs text-red-600">{{ fieldErrors.category }}</p>
      </div>

      <div class="space-y-1">
        <label class="text-sm">Harga</label>
        <input v-model.number="form.price" class="w-full rounded-lg border px-3 py-2" type="number" min="0" required />
        <p v-if="fieldErrors.price" class="text-xs text-red-600">{{ fieldErrors.price }}</p>
      </div>

      <div class="space-y-1">
        <label class="text-sm">Stok</label>
        <input v-model.number="form.stock" class="w-full rounded-lg border px-3 py-2" type="number" min="0" required />
        <p v-if="fieldErrors.stock" class="text-xs text-red-600">{{ fieldErrors.stock }}</p>
      </div>

      <div class="space-y-1">
        <label class="text-sm">Poster Event</label>
        <input class="w-full rounded-lg border px-3 py-2" type="file" accept="image/*" @change="handleFile" />
      </div>

      <div v-if="preview" class="md:col-span-2">
        <img :src="preview" alt="Preview poster" class="h-48 rounded-lg object-cover" />
      </div>

      <div class="md:col-span-2">
        <button class="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white" :disabled="loading" type="submit">
          {{ loading ? "Menyimpan..." : "Simpan Tiket" }}
        </button>
      </div>
      <p v-if="message" class="md:col-span-2 text-sm text-green-600">{{ message }}</p>
      <p v-if="errorMessage" class="md:col-span-2 text-sm text-red-600">{{ errorMessage }}</p>
    </form>
  </section>
</template>
