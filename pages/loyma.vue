<template>
  <iframe
    class="fixed inset-0 h-full w-full border-0"
    :src="gameUrl"
    title="Лойма 3D — прогулка по селу"
    allow="fullscreen"
  ></iframe>
</template>

<script setup lang="ts">
definePageMeta({ layout: false, hideSupport: true });

useHead({ title: "Лойма 3D — InvestHold" });

const gameUrl = `${useRuntimeConfig().app.baseURL}loyma-3d/index.html`;
</script>
