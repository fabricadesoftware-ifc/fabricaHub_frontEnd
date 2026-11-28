<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import IconeSvg from '@/components/global/IconeSvg.vue'

export interface GrupoFiltro {
  chave: string
  rotulo: string
  /** Valor selecionado agora. */
  valor: string
  /** Valor que significa "sem filtro". */
  padrao: string
  opcoes: { valor: string; rotulo: string }[]
}

const props = defineProps<{ grupos: GrupoFiltro[]; rotulo?: string }>()

const emit = defineEmits<{ alterar: [chave: string, valor: string]; limpar: [] }>()

const id = useId()
const raiz = ref<HTMLElement | null>(null)
const painel = ref<HTMLElement | null>(null)
const aberto = ref(false)
const posicao = ref<Record<string, string>>({})

/** Quantos grupos estão filtrando. */
const ativos = computed(() => props.grupos.filter((g) => g.valor !== g.padrao).length)

function posicionar() {
  const gatilho = raiz.value?.getBoundingClientRect()
  if (!gatilho) return
  posicao.value = { top: `${gatilho.bottom + 8}px`, maxHeight: `${window.innerHeight - gatilho.bottom - 20}px` }
}

function abrir() {
  posicionar()
  aberto.value = true
}

function fechar() {
  aberto.value = false
}

function alternar() {
  if (aberto.value) fechar()
  else abrir()
}

function aoTeclar(evento: KeyboardEvent) {
  if (evento.key === 'Escape' && aberto.value) {
    evento.preventDefault()
    fechar()
  }
}

function aoClicarFora(evento: PointerEvent) {
  const alvo = evento.target as Node
  if (aberto.value && !raiz.value?.contains(alvo) && !painel.value?.contains(alvo)) fechar()
}

function aoRolar(evento: Event) {
  if (!aberto.value || painel.value?.contains(evento.target as Node)) return
  posicionar()
}

onMounted(() => {
  document.addEventListener('pointerdown', aoClicarFora)
  window.addEventListener('scroll', aoRolar, true)
  window.addEventListener('resize', posicionar)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', aoClicarFora)
  window.removeEventListener('scroll', aoRolar, true)
  window.removeEventListener('resize', posicionar)
})
</script>

<template>
  <div ref="raiz" class="filtro" :class="{ aberto }" @keydown="aoTeclar">
    <button
      type="button"
      class="gatilho"
      :aria-label="rotulo ?? 'Filtros'"
      aria-haspopup="dialog"
      :aria-expanded="aberto"
      :aria-controls="`${id}-painel`"
      @click="alternar"
    >
      <IconeSvg nome="filtro" :tamanho="16" />
      <span class="texto">Filtros</span>
      <span v-if="ativos" class="contagem" :aria-label="`${ativos} ativos`">{{ ativos }}</span>
      <span class="seta" aria-hidden="true" />
    </button>

    <Teleport to="body">
      <Transition name="painel">
        <div v-if="aberto" :id="`${id}-painel`" ref="painel" class="painel" role="dialog" :aria-label="rotulo ?? 'Filtros'" :style="posicao">
          <section v-for="(grupo, g) in grupos" :key="grupo.chave" class="grupo" :style="{ '--g': g }">
            <h3 class="grupo-titulo">{{ grupo.rotulo }}</h3>
            <div class="opcoes" role="group" :aria-label="grupo.rotulo">
              <button
                v-for="opcao in grupo.opcoes"
                :key="opcao.valor"
                type="button"
                class="opcao"
                :class="{ ativa: grupo.valor === opcao.valor }"
                :aria-pressed="grupo.valor === opcao.valor"
                @click="emit('alterar', grupo.chave, opcao.valor)"
              >
                {{ opcao.rotulo }}
              </button>
            </div>
          </section>

          <footer class="rodape">
            <button type="button" class="limpar" :disabled="!ativos" @click="emit('limpar')">Limpar filtros</button>
            <button type="button" class="pronto" @click="fechar">Pronto</button>
          </footer>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.filtro {
  display: flex;
  width: 100%;
}

.gatilho {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 44px;
  padding: 0 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-btn);
  background: var(--surface);
  color: var(--text);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color var(--dur-media), background-color var(--dur-media), box-shadow var(--dur-media);
}

.gatilho:hover {
  background: var(--surface-2);
}

.aberto .gatilho,
.gatilho:focus-visible {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(255, 106, 0, .22);
}

.texto {
  flex: 1;
  text-align: left;
}

.contagem {
  display: grid;
  place-items: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--brand-orange);
  color: #fff;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
}

.seta {
  flex-shrink: 0;
  width: 6px;
  height: 6px;
  margin-top: -3px;
  border-right: 1.5px solid currentColor;
  border-bottom: 1.5px solid currentColor;
  transform: rotate(45deg);
  transition: transform var(--dur-media) var(--ease-saida), margin var(--dur-media) var(--ease-saida);
}

.aberto .seta {
  margin-top: 3px;
  transform: rotate(-135deg);
}

.painel {
  position: fixed;
  right: 8px;
  left: 8px;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  overflow-y: auto;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-menu);
  box-shadow: 0 16px 36px rgba(0, 0, 0, .55);
  transform-origin: top right;
}

.grupo {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.grupo-titulo {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .14em;
  text-transform: uppercase;
  color: var(--text-subtle);
}

.opcoes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.opcao {
  min-height: 36px;
  padding: 0 14px;
  border: 1px solid rgba(255, 255, 255, .12);
  border-radius: var(--radius-btn);
  background: var(--tile);
  color: var(--text);
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color var(--dur-media), color var(--dur-media), border-color var(--dur-media), transform var(--dur-rapida);
}

.opcao:active {
  transform: scale(.96);
}

.opcao.ativa {
  background: var(--text);
  border-color: var(--text);
  color: var(--ink);
}

.rodape {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.limpar,
.pronto {
  min-height: 44px;
  padding: 0 16px;
  border: 0;
  border-radius: var(--radius-btn);
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.limpar {
  background: transparent;
  color: var(--text-muted);
}

.limpar:disabled {
  opacity: .4;
  cursor: default;
}

.pronto {
  background: var(--brand-orange);
  color: #fff;
}

/* Painel desce com leve zoom e os grupos entram em cascata */
.painel-enter-active {
  transition: opacity .16s ease, transform .2s var(--ease-saida);
}

.painel-leave-active {
  transition: opacity .12s ease, transform .12s ease;
}

.painel-enter-from,
.painel-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(.98);
}

.painel-enter-active .grupo {
  animation: grupo-entra .24s var(--ease-saida) backwards;
  animation-delay: calc(var(--g) * 40ms);
}

@keyframes grupo-entra {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .gatilho,
  .seta,
  .opcao,
  .painel-enter-active,
  .painel-leave-active {
    transition: none;
  }

  .painel-enter-active .grupo {
    animation: none;
  }
}
</style>
