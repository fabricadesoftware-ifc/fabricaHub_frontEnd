<script setup lang="ts">
/**
 * Busca + filtro lado a lado. No desktop só a busca aparece (o filtro vive em pílulas na página);
 * no celular o slot `filtro` (um select) aparece ao lado da busca.
 */
</script>

<template>
  <div class="linha-busca">
    <slot name="busca" />
    <div class="filtro-mobile"><slot name="filtro" /></div>
  </div>
</template>

<style scoped>
.linha-busca {
  display: flex;
  gap: 8px;
}

.filtro-mobile {
  display: none;
}

@media (max-width: 599px) {
  .linha-busca {
    width: calc(100vw - 32px);
  }

  .linha-busca :slotted(.busca) {
    flex: 1 1 0;
    width: auto !important;
    min-width: 0;
  }

  .filtro-mobile {
    display: flex;
    flex: 0 0 140px;
    width: 140px;
    --sel-bg: var(--surface);
  }
}
</style>
