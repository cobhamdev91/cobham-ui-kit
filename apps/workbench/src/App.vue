<script setup lang="ts">
import { CobhamUiProvider } from '@cobham/ui-vue';
import WorkbenchShell from './WorkbenchShell.vue';
</script>

<template>
  <CobhamUiProvider
    scope="root"
    default-kit="pixel"
    default-theme="cyber-dark"
    default-perf="balanced"
  >
    <WorkbenchShell />
  </CobhamUiProvider>
</template>
