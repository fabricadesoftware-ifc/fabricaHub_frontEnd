<script setup lang="ts">
import { computed } from 'vue'
import SelectPersonalizado from '@/components/global/SelectPersonalizado.vue'
import { corStatusTarefa } from '@/utils/cores'
import type { StatusTarefa } from '@/utils/tipos'

const props = defineProps<{
  status: StatusTarefa
  /** Para onde pode mover. Vazio = travado (ex.: em revisão). */
  destinos: StatusTarefa[]
  rotulo: string
  desabilitado?: boolean
}>()

const emit = defineEmits<{ mudar: [status: StatusTarefa] }>()

const opcoes = computed(() => [props.status, ...props.destinos].map((s) => ({ valor: s, rotulo: s })))

function aoMudar(valor: string) {
  if (valor !== props.status) emit('mudar', valor as StatusTarefa)
}
</script>

<template>
  <SelectPersonalizado
    class="seletor"
    :style="{ '--cor': corStatusTarefa[status] }"
    :model-value="status"
    :opcoes="opcoes"
    :rotulo="rotulo"
    :desabilitado="desabilitado || !destinos.length"
    @update:model-value="aoMudar"
  />
</template>

<style scoped>
.seletor {
  justify-self: start;
  width: max-content;
}
</style>
