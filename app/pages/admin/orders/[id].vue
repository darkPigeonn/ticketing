<script setup lang="ts">
import type { OrderDetail } from "~/types/api";
import { getApiErrorMessage } from "~/utils/api-error";

definePageMeta({
  layout: "admin",
  middleware: ["admin-auth"]
});

const adminService = useAdminService();
const route = useRoute();
const loading = ref(true);
const errorMessage = ref("");
const detail = ref<OrderDetail | null>(null);

async function fetchDetail() {
  loading.value = true;
  errorMessage.value = "";
  try {
    detail.value = await adminService.getOrderDetail(String(route.params.id));
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error, "Detail order gagal dimuat.");
  } finally {
    loading.value = false;
  }
}

onMounted(fetchDetail);
</script>

<template>
  <section class="rounded-2xl bg-white p-4 shadow-sm">
    <h2 class="mb-4 text-lg font-semibold">Detail Transaksi</h2>
    <div v-if="loading" class="h-24 animate-pulse rounded-lg bg-slate-100" />
    <p v-else-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>
    <div v-else-if="detail" class="space-y-2 text-sm">
      <p><span class="text-slate-500">Invoice:</span> {{ detail.id }}</p>
      <p><span class="text-slate-500">Pembeli:</span> {{ detail.buyerName }}</p>
      <p><span class="text-slate-500">Email:</span> {{ detail.buyerEmail }}</p>
      <p><span class="text-slate-500">WhatsApp:</span> {{ detail.buyerWhatsapp }}</p>
      <p><span class="text-slate-500">Event:</span> {{ detail.eventName }}</p>
      <p><span class="text-slate-500">Jumlah:</span> {{ detail.quantity }}</p>
      <p><span class="text-slate-500">Total:</span> Rp{{ detail.total.toLocaleString("id-ID") }}</p>
      <p class="pt-2"><StatusBadge :status="detail.status" /></p>
    </div>
  </section>
</template>
