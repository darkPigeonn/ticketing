<template>
  <div class="min-h-screen bg-slate-100">
    <div class="mx-auto flex max-w-7xl gap-4 p-4">
      <aside class="hidden w-64 rounded-2xl bg-white p-4 shadow-sm md:block">
        <h2 class="mb-6 text-lg font-semibold">Admin Panel</h2>
        <nav class="space-y-2 text-sm">
          <NuxtLink class="block rounded-lg px-3 py-2 hover:bg-slate-100" to="/admin">Dashboard</NuxtLink>
          <NuxtLink class="block rounded-lg px-3 py-2 hover:bg-slate-100" to="/admin/orders">Order</NuxtLink>
          <NuxtLink class="block rounded-lg px-3 py-2 hover:bg-slate-100" to="/admin/tickets">Manajemen Tiket</NuxtLink>
        </nav>
      </aside>

      <div class="flex-1">
        <header class="mb-4 rounded-2xl bg-white p-4 shadow-sm">
          <div class="flex items-center justify-between">
            <h1 class="text-lg font-semibold">Ticketing Admin Dashboard</h1>
            <button class="rounded-full bg-slate-900 px-4 py-2 text-sm text-white">Admin Profile</button>
          </div>
        </header>
        <slot />
      </div>
    </div>
  </div>
</template>
