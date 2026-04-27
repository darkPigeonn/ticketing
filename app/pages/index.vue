<script setup lang="ts">
import type { TicketItem } from "~/types/api";
import { getApiErrorMessage } from "~/utils/api-error";

const publicService = usePublicService();
const selectedCategory = ref("all");
const loading = ref(true);
const errorMessage = ref("");

const tickets = ref<TicketItem[]>([]);

const categories = [
  { label: "Semua", value: "all" },
  { label: "Music", value: "music" },
  { label: "Conference", value: "conference" },
  { label: "Workshop", value: "workshop" }
];

const totalStock = computed(() => tickets.value.reduce((acc, item) => acc + item.stock, 0));
const cheapestPrice = computed(() => {
  if (!tickets.value.length) return 0;
  return Math.min(...tickets.value.map((item) => item.price));
});
const featuredTickets = computed(() => tickets.value.slice(0, 2));

function formatCategory(category: string) {
  return category.charAt(0).toUpperCase() + category.slice(1);
}

const filteredTickets = computed(() => {
  if (selectedCategory.value === "all") {
    return tickets.value;
  }
  return tickets.value.filter((ticket) => ticket.category === selectedCategory.value);
});

async function fetchTickets() {
  loading.value = true;
  errorMessage.value = "";
  try {
    tickets.value = await publicService.getTickets(selectedCategory.value);
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error, "Gagal memuat tiket. Silakan coba lagi.");
  } finally {
    loading.value = false;
  }
}

watch(selectedCategory, fetchTickets);

onMounted(() => {
  fetchTickets();
});
</script>

<template>
  <section class="relative overflow-hidden">
    <div class="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-200/50 blur-3xl" />
    <div class="pointer-events-none absolute -right-24 top-1/3 h-80 w-80 rounded-full bg-fuchsia-200/40 blur-3xl" />

    <div class="relative mx-auto max-w-6xl space-y-8 p-4 md:p-6">
      <header class="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-indigo-900 to-fuchsia-900 p-6 text-white md:p-10">
        <div class="relative z-10 grid items-center gap-8 lg:grid-cols-2">
          <div>
            <p class="mb-3 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
              Guest-First Checkout Experience
            </p>
            <h1 class="text-3xl font-bold leading-tight md:text-5xl">
              Jelajahi Event Seru,
              <span class="bg-gradient-to-r from-cyan-300 to-fuchsia-300 bg-clip-text text-transparent"> Checkout dalam hitungan detik.</span>
            </h1>
            <p class="mt-4 max-w-xl text-sm text-slate-200 md:text-base">
              Tiket resmi, pembayaran fleksibel, dan akses instan via token URL. Tanpa ribet daftar akun.
            </p>
            <div class="mt-6 flex flex-wrap gap-2 text-xs md:text-sm">
              <span class="rounded-full border border-white/20 bg-white/10 px-3 py-1">🔥 {{ tickets.length }} Event Aktif</span>
              <span class="rounded-full border border-white/20 bg-white/10 px-3 py-1">🎟️ Stok {{ totalStock.toLocaleString("id-ID") }}</span>
              <span class="rounded-full border border-white/20 bg-white/10 px-3 py-1">
                💸 Mulai Rp{{ cheapestPrice.toLocaleString("id-ID") }}
              </span>
            </div>
          </div>

          <div class="grid gap-3 sm:grid-cols-2">
            <article
              v-for="item in featuredTickets"
              :key="item.id"
              class="rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur"
            >
              <img :src="item.image" :alt="item.name" class="h-24 w-full rounded-xl object-cover" />
              <p class="mt-2 line-clamp-1 text-sm font-semibold">{{ item.name }}</p>
              <p class="text-xs text-slate-200">{{ formatCategory(item.category) }}</p>
              <p class="mt-1 text-sm font-semibold">Rp{{ item.price.toLocaleString("id-ID") }}</p>
            </article>
          </div>
        </div>
        <div class="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-cyan-300/20 blur-3xl" />
        <div class="pointer-events-none absolute -bottom-10 left-10 h-40 w-40 rounded-full bg-fuchsia-300/20 blur-3xl" />
      </header>

      <section class="rounded-3xl border border-white/60 bg-white/80 p-4 shadow-xl shadow-slate-200/40 backdrop-blur md:p-6">
        <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-xl font-bold md:text-2xl">Pilih Tiket Favoritmu</h2>
            <p class="text-sm text-slate-500">Filter cepat berdasarkan kategori event.</p>
          </div>
          <p class="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            Menampilkan {{ filteredTickets.length }} tiket
          </p>
        </div>

        <div class="mb-6 flex gap-2 overflow-x-auto pb-2">
          <button
            v-for="category in categories"
            :key="category.value"
            class="rounded-full border px-4 py-2 text-sm font-medium transition"
            :class="
              selectedCategory === category.value
                ? 'border-indigo-600 bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-md shadow-indigo-200'
                : 'border-slate-300 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-700'
            "
            @click="selectedCategory = category.value"
          >
            {{ category.label }}
          </button>
        </div>

        <div v-if="loading" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SkeletonCard v-for="n in 3" :key="n" />
        </div>

        <p v-else-if="errorMessage" class="rounded-xl bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</p>

        <div v-else-if="!filteredTickets.length" class="rounded-2xl bg-white p-8 text-center shadow-sm">
          <p class="text-base font-semibold">Belum ada tiket untuk kategori ini.</p>
          <p class="mt-1 text-sm text-slate-500">Coba pilih kategori lain untuk melihat event yang tersedia.</p>
        </div>

        <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <article
            v-for="ticket in filteredTickets"
            :key="ticket.id"
            class="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-100"
          >
            <div class="relative">
              <img :src="ticket.image" :alt="ticket.name" class="h-48 w-full object-cover transition duration-500 group-hover:scale-105" />
              <span
                class="absolute left-3 top-3 rounded-full border border-white/70 bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-700 backdrop-blur"
              >
                {{ formatCategory(ticket.category) }}
              </span>
            </div>
            <div class="space-y-3 p-4">
              <h3 class="line-clamp-1 text-lg font-semibold">{{ ticket.name }}</h3>
              <div class="flex items-center justify-between text-sm">
                <p class="text-slate-500">Stok tersisa: <span class="font-medium text-slate-700">{{ ticket.stock }}</span></p>
                <p class="font-bold text-indigo-700">Rp{{ ticket.price.toLocaleString("id-ID") }}</p>
              </div>
              <NuxtLink
                :to="`/checkout/${ticket.id}?name=${encodeURIComponent(ticket.name)}&price=${ticket.price}`"
                class="inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-gradient-to-r hover:from-indigo-600 hover:to-fuchsia-600"
              >
                Pesan Tiket Sekarang
              </NuxtLink>
            </div>
          </article>
        </div>
      </section>
    </div>
  </section>
</template>
