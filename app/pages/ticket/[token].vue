<script setup lang="ts">
import type { GuestTicket } from "~/types/api";
import { getApiErrorMessage } from "~/utils/api-error";

const route = useRoute();
const publicService = usePublicService();
const token = computed(() => String(route.params.token));
const loading = ref(true);
const errorMessage = ref("");
const ticket = ref<GuestTicket | null>(null);

async function fetchTicket() {
  loading.value = true;
  errorMessage.value = "";
  try {
    ticket.value = await publicService.getGuestTicket(token.value);
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error, "Tiket tidak ditemukan atau token tidak valid.");
  } finally {
    loading.value = false;
  }
}

async function downloadPdf() {
  try {
    const result = await publicService.getTicketPdf(token.value);
    window.open(result.url, "_blank");
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error, "Gagal mengunduh PDF tiket.");
  }
}

async function saveToGoogleWallet() {
  try {
    const result = await publicService.getGoogleWalletLink(token.value);
    window.open(result.saveUrl, "_blank");
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error, "Gagal membuka Google Wallet.");
  }
}

onMounted(fetchTicket);
</script>

<template>
  <section class="mx-auto max-w-xl p-4 md:p-6">
    <div class="rounded-2xl bg-white p-5 shadow-sm md:p-6">
      <h1 class="text-2xl font-bold">Tiket Anda</h1>
      <p class="mt-2 text-sm text-slate-500">Akses tamu berbasis token URL setelah pembayaran berhasil.</p>
      <div v-if="loading" class="mt-4 animate-pulse rounded-xl bg-slate-100 p-8" />
      <div v-else-if="ticket" class="mt-4 rounded-xl bg-slate-50 p-4 text-sm">
        <p><span class="text-slate-500">Event:</span> {{ ticket.eventName }}</p>
        <p><span class="text-slate-500">Nama:</span> {{ ticket.buyerName }}</p>
        <p><span class="text-slate-500">Jumlah:</span> {{ ticket.quantity }}</p>
        <p class="break-all"><span class="text-slate-500">Token:</span> {{ token }}</p>
      </div>
      <p v-if="errorMessage" class="mt-3 text-sm text-red-600">{{ errorMessage }}</p>
      <div class="mt-6 grid gap-3 sm:grid-cols-2">
        <button class="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white" @click="downloadPdf">
          Download PDF
        </button>
        <button class="rounded-lg border px-4 py-2 text-sm" @click="saveToGoogleWallet">
          Simpan ke Google Wallet
        </button>
      </div>
    </div>
  </section>
</template>
