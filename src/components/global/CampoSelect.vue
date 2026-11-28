<script setup lang="ts">
import { computed, useId } from 'vue'
import SelectPersonalizado from '@/components/global/SelectPersonalizado.vue'

const props = withDefaults(
  defineProps<{
    label: string
    /** String simples = valor e rótulo iguais. */
    opcoes: (string | { valor: string; rotulo: string })[]
    /** Primeira opção com valor vazio (ex.: "Todos"). */
    vazio?: string
    /** `lado`: label à esquerda (filtros); `cima`: label acima (formulários). */
    disposicao?: 'lado' | 'cima'
  }>(),
  { vazio: '', disposicao: 'lado' },
)

const modelo = defineModel<string>({ default: '' })
const idLabel = useId()

const todas = computed(() => (props.vazio ? [{ valor: '', rotulo: props.vazio }, ...props.opcoes.map((o) => (typeof o === 'string' ? { valor: o, rotulo: o } : o))] : props.opcoes))
</script>

<template>
  <div class="campo-select" :class="disposicao">
    <span :id="idLabel" class="label">{{ label }}</span>
    <SelectPersonalizado
      v-model="modelo"
      :opcoes="todas"
      :rotulado-por="idLabel"
      variante="campo"
      :bloco="disposicao === 'cima'"
      :style="{ '--sel-bg': disposicao === 'cima' ? 'var(--ink)' : 'var(--surface)' }"
    />
  </div>
</template>

<style scoped>
.campo-select {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.cima {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
}

.label {
  font-size: 12px;
  color: var(--text-muted);
}

.cima .label {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .14em;
  text-transform: uppercase;
  color: var(--text-subtle);
}
</style>
