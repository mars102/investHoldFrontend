<template>
  <EditorOphxDemo />
</template>

<script setup lang="ts">
// Public page: no auth middleware — the editor works for guests too
// (documents live in the browser and in downloaded .ophx files).
// hideSupport: the support robot would cover the editor
definePageMeta({ layout: false, hideSupport: true });

useHead({ title: "Редактор документов — InvestHold" });
</script>
