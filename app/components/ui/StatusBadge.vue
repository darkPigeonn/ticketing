<script setup lang="ts">
const props = defineProps<{
  status: "paid" | "pending" | "expired";
}>();

const badgeClass = computed(() => {
  if (props.status === "paid") return "bg-green-100 text-green-700";
  if (props.status === "pending") return "bg-yellow-100 text-yellow-700";
  return "bg-red-100 text-red-700";
});
</script>

<template>
  <span class="rounded-full px-3 py-1 text-xs font-semibold capitalize" :class="badgeClass">
    {{ status }}
  </span>
</template>
