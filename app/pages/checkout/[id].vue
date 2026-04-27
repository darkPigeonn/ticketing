<script setup lang="ts">
import type { BuyerForm, PaymentMethod } from "~/stores/checkout";
import { useCheckoutStore } from "~/stores/checkout";
import type { GuestCheckoutPayload } from "~/types/api";
import { getApiErrorMessage, isSchemaValidationError } from "~/utils/api-error";

const route = useRoute();
const router = useRouter();
const publicService = usePublicService();
const checkout = useCheckoutStore();

const step = ref(1);
const ticketId = computed(() => String(route.params.id));
const ticketName = computed(() => String(route.query.name || "Ticket Event"));
const ticketPrice = computed(() => Number(route.query.price || 0));

const form = reactive<BuyerForm>({
  name: checkout.buyer.name,
  email: checkout.buyer.email,
  whatsapp: checkout.buyer.whatsapp
});

const errors = reactive({
  name: "",
  email: "",
  whatsapp: ""
});

const payment = ref<PaymentMethod>(checkout.paymentMethod);
const isSubmitting = ref(false);
const apiError = ref("");
const steps = [
  { id: 1, title: "Jumlah", subtitle: "Pilih tiket" },
  { id: 2, title: "Data Diri", subtitle: "Isi informasi" },
  { id: 3, title: "Pembayaran", subtitle: "Konfirmasi order" }
];

watch(
  () => route.fullPath,
  async () => {
    checkout.setTicket({
      id: ticketId.value,
      name: ticketName.value,
      price: ticketPrice.value
    });

    try {
      const ticket = await publicService.getTicketById(ticketId.value);
      checkout.setTicket(ticket);
    } catch {
      // Fallback tetap pakai query param.
    }
  },
  { immediate: true }
);

watch(form, validateAll, { deep: true });

function validateAll() {
  errors.name = form.name.length >= 3 ? "" : "Nama minimal 3 karakter.";
  errors.email = /\S+@\S+\.\S+/.test(form.email) ? "" : "Email tidak valid.";
  errors.whatsapp = /^(\+62|08)\d{8,13}$/.test(form.whatsapp) ? "" : "No. WA tidak valid.";
}

function goNext() {
  if (step.value === 1) {
    step.value = 2;
    return;
  }

  if (step.value === 2) {
    validateAll();
    if (errors.name || errors.email || errors.whatsapp) return;
    checkout.setBuyer({ ...form });
    step.value = 3;
  }
}

async function placeOrder() {
  checkout.setBuyer({ ...form });
  checkout.setPayment(payment.value);
  isSubmitting.value = true;
  apiError.value = "";
  try {
    const payload: GuestCheckoutPayload = {
      ticketId: checkout.ticketId,
      quantity: checkout.quantity,
      paymentMethod: payment.value,
      buyer: form
    };
    const result = await publicService.guestCheckout(payload);
    router.push(`/ticket/${result.ticketToken}`);
  } catch (error) {
    if (isSchemaValidationError(error)) {
      if (error.fieldErrors["buyer.name"]) errors.name = error.fieldErrors["buyer.name"];
      if (error.fieldErrors["buyer.email"]) errors.email = error.fieldErrors["buyer.email"];
      if (error.fieldErrors["buyer.whatsapp"]) errors.whatsapp = error.fieldErrors["buyer.whatsapp"];
    }
    apiError.value = getApiErrorMessage(error, "Gagal membuat pesanan. Coba lagi sebentar.");
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <section class="relative overflow-hidden">
    <div class="pointer-events-none absolute -left-24 -top-20 h-64 w-64 rounded-full bg-indigo-200/50 blur-3xl" />
    <div class="pointer-events-none absolute -right-20 top-16 h-72 w-72 rounded-full bg-fuchsia-200/40 blur-3xl" />

    <div class="relative mx-auto max-w-3xl space-y-5 p-4 md:p-6">
      <header class="rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-900 to-fuchsia-900 p-5 text-white md:p-7">
        <p class="mb-2 inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium">
          Secure Guest Checkout
        </p>
        <h1 class="text-2xl font-bold md:text-3xl">Selesaikan Pembelian Tiketmu</h1>
        <p class="mt-1 text-sm text-slate-200">Langkah {{ step }} dari 3 · proses cepat tanpa registrasi akun.</p>
      </header>

      <div class="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        <div
          v-for="item in steps"
          :key="item.id"
          class="rounded-xl px-3 py-2 text-center text-xs md:text-sm"
          :class="step >= item.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'"
        >
          <p class="font-semibold">{{ item.title }}</p>
          <p class="text-[11px] opacity-90">{{ item.subtitle }}</p>
        </div>
      </div>

      <div class="rounded-3xl border border-slate-100 bg-white p-4 shadow-xl shadow-slate-200/40 md:p-6">
        <Transition name="step" mode="out-in">
          <div v-if="step === 1" key="step-1" class="space-y-4">
            <h2 class="text-lg font-semibold">Pilih Jumlah Tiket</h2>
            <div class="rounded-2xl bg-slate-50 p-4">
              <p class="line-clamp-1 font-medium">{{ checkout.ticketName }}</p>
              <p class="mt-1 text-sm text-slate-500">Harga satuan: Rp{{ checkout.ticketPrice.toLocaleString("id-ID") }}</p>
            </div>
            <div class="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-3">
              <button
                class="h-11 w-11 rounded-xl border border-slate-300 text-lg font-semibold transition hover:scale-105 hover:border-indigo-400 hover:text-indigo-700 active:scale-95"
                @click="checkout.setQuantity(checkout.quantity - 1)"
              >
                -
              </button>
              <span class="w-20 text-center text-2xl font-bold text-indigo-700">{{ checkout.quantity }}</span>
              <button
                class="h-11 w-11 rounded-xl border border-slate-300 text-lg font-semibold transition hover:scale-105 hover:border-indigo-400 hover:text-indigo-700 active:scale-95"
                @click="checkout.setQuantity(checkout.quantity + 1)"
              >
                +
              </button>
            </div>
          </div>

          <div v-else-if="step === 2" key="step-2" class="space-y-4">
            <h2 class="text-lg font-semibold">Isi Data Diri</h2>
            <div class="space-y-1">
              <label class="text-sm font-medium">Nama</label>
              <input
                v-model="form.name"
                class="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none transition focus:scale-[1.01] focus:border-indigo-500"
                type="text"
              />
              <p class="text-xs text-red-600">{{ errors.name }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium">Email</label>
              <input
                v-model="form.email"
                class="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none transition focus:scale-[1.01] focus:border-indigo-500"
                type="email"
              />
              <p class="text-xs text-red-600">{{ errors.email }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium">No. WhatsApp</label>
              <input
                v-model="form.whatsapp"
                class="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none transition focus:scale-[1.01] focus:border-indigo-500"
                type="tel"
              />
              <p class="text-xs text-red-600">{{ errors.whatsapp }}</p>
            </div>
          </div>

          <div v-else key="step-3" class="space-y-4">
            <h2 class="text-lg font-semibold">Ringkasan & Pembayaran</h2>
            <div class="rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-900 p-4 text-sm text-white">
              <p><span class="text-slate-300">Tiket:</span> {{ checkout.ticketName }}</p>
              <p><span class="text-slate-300">Qty:</span> {{ checkout.quantity }}</p>
              <p class="mt-1 text-base font-semibold">Total: Rp{{ checkout.subtotal.toLocaleString("id-ID") }}</p>
            </div>
            <div class="space-y-2">
              <label class="block text-sm font-medium">Metode Pembayaran</label>
              <select v-model="payment" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none transition focus:border-indigo-500">
                <option value="qris">QRIS</option>
                <option value="va_bca">Virtual Account BCA</option>
                <option value="ewallet">E-Wallet</option>
              </select>
            </div>
          </div>
        </Transition>
      </div>

      <div class="rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-sm">
        <div class="flex justify-between">
          <button
            v-if="step > 1"
            class="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium transition hover:border-indigo-400 hover:text-indigo-700 active:scale-95"
            @click="step -= 1"
          >
            Kembali
          </button>
          <span v-else />
          <button
            class="rounded-xl bg-gradient-to-r from-slate-900 to-indigo-700 px-5 py-2.5 text-sm font-medium text-white shadow-md shadow-indigo-200 transition hover:scale-[1.02] hover:from-indigo-700 hover:to-fuchsia-700 active:scale-95"
            :disabled="isSubmitting"
            @click="step === 3 ? placeOrder() : goNext()"
          >
            {{ step === 3 ? (isSubmitting ? "Memproses..." : "Bayar Sekarang") : "Lanjut" }}
          </button>
        </div>
        <p v-if="apiError" class="mt-3 text-sm text-red-600">{{ apiError }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.step-enter-active,
.step-leave-active {
  transition: all 0.25s ease;
}

.step-enter-from {
  opacity: 0;
  transform: translateX(14px);
}

.step-leave-to {
  opacity: 0;
  transform: translateX(-14px);
}
</style>
