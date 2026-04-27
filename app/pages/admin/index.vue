<script setup lang="ts">
import { getApiErrorMessage } from "~/utils/api-error";

definePageMeta({
  layout: "admin",
  middleware: ["admin-auth"]
});

const adminService = useAdminService();
const loading = ref(true);
const errorMessage = ref("");
const cards = ref<{ title: string; value: string }[]>([]);

async function fetchAnalytics() {
  loading.value = true;
  errorMessage.value = "";
  try {
    const data = await adminService.getAnalyticsOverview();
    cards.value = [
      { title: "Total Penjualan Hari Ini", value: `Rp${data.totalSalesToday.toLocaleString("id-ID")}` },
      { title: "Tiket Terlaris", value: data.topTicketName },
      { title: "Sisa Stok", value: `${data.remainingStock} tiket` }
    ];
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error, "Gagal memuat analytics.");
  } finally {
    loading.value = false;
  }
}

onMounted(fetchAnalytics);
</script>

<template>
  <section class="space-y-4">
    <div v-if="loading" class="grid gap-4 md:grid-cols-3">
      <SkeletonCard v-for="n in 3" :key="n" />
    </div>
    <p v-else-if="errorMessage" class="rounded-xl bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</p>
    <div v-else class="grid gap-4 md:grid-cols-3">
      <div v-for="card in cards" :key="card.title" class="rounded-xl bg-white p-4 shadow-sm">
        <p class="text-sm text-slate-500">{{ card.title }}</p>
        <p class="mt-2 text-xl font-bold">{{ card.value }}</p>
      </div>
    </div>
  </section>
</template>
