<script setup lang="ts">
import type { OrderItem } from "~/types/api";
import { getApiErrorMessage } from "~/utils/api-error";

definePageMeta({
  layout: "admin",
  middleware: ["admin-auth"]
});

const adminService = useAdminService();
const loading = ref(true);
const actionLoadingId = ref("");
const errorMessage = ref("");
const successMessage = ref("");
const orders = ref<OrderItem[]>([]);

async function fetchOrders() {
  loading.value = true;
  errorMessage.value = "";
  try {
    orders.value = await adminService.getOrders();
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error, "Gagal memuat daftar transaksi.");
  } finally {
    loading.value = false;
  }
}

async function onAction(type: "detail" | "resend" | "confirm", orderId: string) {
  actionLoadingId.value = orderId + type;
  successMessage.value = "";
  errorMessage.value = "";
  try {
    if (type === "detail") {
      await navigateTo(`/admin/orders/${orderId}`);
      return;
    }
    if (type === "resend") {
      await adminService.resendTicketEmail(orderId);
      successMessage.value = `Email tiket untuk ${orderId} berhasil dikirim ulang.`;
    }
    if (type === "confirm") {
      await adminService.confirmOrderManual(orderId);
      successMessage.value = `Order ${orderId} berhasil dikonfirmasi manual.`;
      await fetchOrders();
    }
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error, "Aksi gagal dijalankan. Coba lagi.");
  } finally {
    actionLoadingId.value = "";
  }
}

onMounted(fetchOrders);
</script>

<template>
  <section class="rounded-2xl bg-white p-4 shadow-sm">
    <h2 class="mb-4 text-lg font-semibold">Daftar Transaksi</h2>

    <div v-if="loading" class="space-y-3">
      <div v-for="n in 4" :key="n" class="h-12 animate-pulse rounded-lg bg-slate-100" />
    </div>
    <p v-else-if="errorMessage" class="mb-3 rounded-lg bg-red-50 p-2 text-sm text-red-700">{{ errorMessage }}</p>
    <p v-if="successMessage" class="mb-3 rounded-lg bg-green-50 p-2 text-sm text-green-700">{{ successMessage }}</p>

    <div v-if="!loading && orders.length > 0" class="overflow-x-auto">
      <table class="w-full min-w-[780px] text-left text-sm">
        <thead>
          <tr class="border-b">
            <th class="p-3">Invoice</th>
            <th class="p-3">Pembeli</th>
            <th class="p-3">Total</th>
            <th class="p-3">Status</th>
            <th class="p-3">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in orders" :key="order.id" class="border-b">
            <td class="p-3">{{ order.id }}</td>
            <td class="p-3">{{ order.buyer }}</td>
            <td class="p-3">Rp{{ order.total.toLocaleString("id-ID") }}</td>
            <td class="p-3"><StatusBadge :status="order.status" /></td>
            <td class="p-3">
              <div class="flex flex-wrap gap-2">
                <button class="rounded-md border px-2 py-1" :disabled="Boolean(actionLoadingId)" @click="onAction('detail', order.id)">
                  Lihat Detail
                </button>
                <button class="rounded-md border px-2 py-1" :disabled="Boolean(actionLoadingId)" @click="onAction('resend', order.id)">
                  {{ actionLoadingId === order.id + "resend" ? "Memproses..." : "Kirim Ulang Email Tiket" }}
                </button>
                <button class="rounded-md border px-2 py-1" :disabled="Boolean(actionLoadingId)" @click="onAction('confirm', order.id)">
                  {{ actionLoadingId === order.id + "confirm" ? "Memproses..." : "Konfirmasi Manual" }}
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="!loading && !orders.length" class="text-sm text-slate-500">Belum ada transaksi.</p>
  </section>
</template>
