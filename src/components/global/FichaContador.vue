<script setup lang="ts">
import ContadorMecanico from '@/components/global/ContadorMecanico.vue'

withDefaults(
  defineProps<{
    numero: number
    label: string
    descricao?: string
    destaque?: boolean
    /** Ficha menor (ex.: resumo do projeto). */
    compacto?: boolean
  }>(),
  { descricao: '', destaque: false, compacto: false },
)
</script>

<template>
  <article class="ficha" :class="{ destaque, compacto, 'sem-descricao': !descricao && !compacto }">
    <p class="label">{{ label }}</p>
    <p><ContadorMecanico :numero="numero" :tom="destaque ? 'destaque' : 'normal'" :tamanho="compacto ? 'pequeno' : 'normal'" /></p>
    <p v-if="descricao" class="descricao">{{ descricao }}</p>
  </article>
</template>

<style scoped>
.ficha {
  position: relative;
  margin-top: 14px; /* espaço para a aba */
  padding: 16px 18px;
  background: var(--surface);
  border-radius: 0 var(--radius-card) var(--radius-card) var(--radius-card);
  box-shadow: var(--shadow-hard);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* Aba da pasta, colada no topo esquerdo */
.ficha::before {
  content: '';
  position: absolute;
  left: 0;
  bottom: 100%;
  width: 92px;
  height: 14px;
  background: inherit;
  border-radius: 6px 6px 0 0;
}

.label {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: var(--accent);
}

.descricao {
  font-size: 13px;
  color: var(--text-muted);
}

/* Sem descrição: o número desce, com mais respiro entre o rótulo e ele */
.sem-descricao {
  gap: 22px;
  padding-bottom: 24px;
}

/* Compacto: ficha menor, aba curta */
.compacto {
  margin-top: 10px;
  padding: 12px 14px;
  gap: 6px;
  background: var(--surface-2);
  border-radius: 0 var(--radius-btn) var(--radius-btn) var(--radius-btn);
}

.compacto::before {
  width: 46px;
  height: 10px;
  border-radius: 4px 4px 0 0;
}

.compacto .label {
  font-size: 9.5px;
  color: var(--text-subtle);
}

/* Destaque: fundo laranja, todo texto branco */
.destaque {
  background: var(--brand-orange);
}

.destaque .label,
.destaque .descricao {
  color: var(--text);
}

/* Hover: sobe um pouco e a sombra dura cresce */
.ficha {
  transition: transform var(--dur-media) var(--ease-saida), box-shadow var(--dur-media) var(--ease-saida),
    border-color var(--dur-media);
}

.ficha:hover {
  transform: translateY(-2px);
  box-shadow: var(--sombra-elevada);
}

@media (max-width: 599px) {
  .ficha:not(.compacto) {
    padding: 14px;
  }

  .ficha:not(.compacto) .label {
    font-size: 10px;
    letter-spacing: .04em;
  }

  .sem-descricao {
    gap: 14px;
    padding-bottom: 16px;
  }
}
</style>
