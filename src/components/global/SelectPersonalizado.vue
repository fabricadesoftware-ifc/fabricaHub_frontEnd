<script setup lang="ts" generic="T extends string | number | boolean">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue'

type Valor = string | number | boolean
interface OpcaoSelect {
  valor: Valor
  rotulo: string
}

const props = withDefaults(
  defineProps<{
    /** String simples = valor e rótulo iguais. */
    opcoes: (string | OpcaoSelect)[]
    /** Texto do leitor de tela quando não há rótulo visível. */
    rotulo?: string
    /** Id do elemento que rotula o campo (alternativa ao `rotulo`). */
    rotuladoPor?: string
    desabilitado?: boolean
    /** Texto quando nenhuma opção bate com o valor. */
    placeholder?: string
    /** `chip`: pequeno (status); `campo`: altura e fundo de campo de formulário. */
    variante?: 'chip' | 'campo'
    /** Ocupa toda a largura do contêiner. */
    bloco?: boolean
    /** Bloqueia o envio do formulário enquanto nada estiver selecionado. */
    obrigatorio?: boolean
  }>(),
  {
    rotulo: undefined,
    rotuladoPor: undefined,
    desabilitado: false,
    placeholder: 'Selecione',
    variante: 'chip',
    bloco: false,
    obrigatorio: false,
  },
)

const modelo = defineModel<T>()

const itens = computed<OpcaoSelect[]>(() =>
  props.opcoes.map((o) => (typeof o === 'object' ? o : { valor: o, rotulo: o })),
)

const id = useId()
const raiz = ref<HTMLElement | null>(null)
const lista = ref<HTMLElement | null>(null)
const gatilhoEl = ref<HTMLElement | null>(null)
const aberto = ref(false)
const ativo = ref(0)
const posicao = ref<Record<string, string>>({})

const selecionada = computed(() => itens.value.find((o) => o.valor === modelo.value))
const idOpcao = (i: number) => `${id}-opcao-${i}`

/** A lista vai para o body (position: fixed) para não ser cortada por overflow dos pais. */
function posicionar() {
  const gatilho = raiz.value?.getBoundingClientRect()
  if (!gatilho) return
  const altura = Math.min(240, itens.value.length * 38 + 8)
  const embaixo = window.innerHeight - gatilho.bottom
  const sobe = embaixo < altura + 12 && gatilho.top > embaixo
  const maxLargura = Math.min(280, window.innerWidth - 16)
  // Gatilho na metade direita da tela: a lista abre alinhada pela direita para não vazar
  const pelaDireita = gatilho.left + maxLargura > window.innerWidth - 8
  const lado = pelaDireita
    ? { right: `${Math.max(8, window.innerWidth - gatilho.right)}px`, left: 'auto' }
    : { left: `${Math.max(8, gatilho.left)}px`, right: 'auto' }
  posicao.value = {
    ...lado,
    minWidth: `${Math.min(gatilho.width, maxLargura)}px`,
    maxWidth: `${maxLargura}px`,
    ...(sobe
      ? { bottom: `${window.innerHeight - gatilho.top + 6}px`, top: 'auto', transformOrigin: 'bottom left' }
      : { top: `${gatilho.bottom + 6}px`, bottom: 'auto', transformOrigin: 'top left' }),
  }
}

async function abrir() {
  if (props.desabilitado || aberto.value) return
  posicionar()
  const atual = itens.value.findIndex((o) => o.valor === modelo.value)
  ativo.value = atual >= 0 ? atual : 0
  aberto.value = true
  await nextTick()
  document.getElementById(idOpcao(ativo.value))?.scrollIntoView({ block: 'nearest' })
}

function fechar() {
  aberto.value = false
}

function escolher(i: number) {
  const opcao = itens.value[i]
  if (opcao) modelo.value = opcao.valor as T
  fechar()
}

function mover(passo: number) {
  const total = itens.value.length
  if (!total) return
  ativo.value = (ativo.value + passo + total) % total
  document.getElementById(idOpcao(ativo.value))?.scrollIntoView({ block: 'nearest' })
}

function aoTeclar(evento: KeyboardEvent) {
  switch (evento.key) {
    case 'ArrowDown':
    case 'ArrowUp':
      evento.preventDefault()
      if (!aberto.value) abrir()
      else mover(evento.key === 'ArrowDown' ? 1 : -1)
      break
    case 'Home':
    case 'End':
      if (!aberto.value) return
      evento.preventDefault()
      ativo.value = evento.key === 'Home' ? 0 : itens.value.length - 1
      break
    case 'Enter':
    case ' ':
      evento.preventDefault()
      if (aberto.value) escolher(ativo.value)
      else abrir()
      break
    case 'Escape':
      if (aberto.value) {
        evento.preventDefault()
        fechar()
      }
      break
    case 'Tab':
      fechar()
      break
  }
}

function aoClicarFora(evento: PointerEvent) {
  const alvo = evento.target as Node
  if (aberto.value && !raiz.value?.contains(alvo) && !lista.value?.contains(alvo)) fechar()
}

/** Rolar a página ou redimensionar: reposiciona (rolar dentro da própria lista não conta). */
function aoRolar(evento: Event) {
  if (!aberto.value || lista.value?.contains(evento.target as Node)) return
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
  <div ref="raiz" class="select" :class="[variante, { aberto, desabilitado, bloco }]">
    <button
      type="button"
      ref="gatilhoEl"
      class="gatilho"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="aberto"
      :aria-controls="`${id}-lista`"
      :aria-activedescendant="aberto ? idOpcao(ativo) : undefined"
      :aria-label="rotuladoPor ? undefined : rotulo"
      :aria-labelledby="rotuladoPor"
      :disabled="desabilitado"
      @click="aberto ? fechar() : abrir()"
      @keydown="aoTeclar"
    >
      <span class="valor">{{ selecionada?.rotulo ?? placeholder }}</span>
      <span class="seta" aria-hidden="true" />
    </button>

    <input
      v-if="obrigatorio"
      class="validacao"
      tabindex="-1"
      aria-hidden="true"
      required
      :value="selecionada ? '1' : ''"
      @focus="gatilhoEl?.focus()"
    />

    <Teleport to="body">
    <Transition name="lista">
      <ul v-if="aberto" :id="`${id}-lista`" ref="lista" class="lista" :style="posicao" role="listbox" :aria-labelledby="rotuladoPor" :aria-label="rotuladoPor ? undefined : rotulo">
        <li
          v-for="(opcao, i) in itens"
          :id="idOpcao(i)"
          :key="opcao.valor"
          class="opcao"
          :class="{ ativa: i === ativo, selecionada: opcao.valor === modelo }"
          role="option"
          :aria-selected="opcao.valor === modelo"
          :style="{ '--i': i }"
          @pointermove="ativo = i"
          @click="escolher(i)"
        >
          {{ opcao.rotulo }}
          <span v-if="opcao.valor === modelo" class="marca" aria-hidden="true" />
        </li>
      </ul>
    </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.select {
  position: relative;
  display: inline-flex;
  min-width: 0;
  /* O pai pode definir --cor para colorir borda, texto e seta */
  --cor-sel: var(--cor, var(--text));
}

.bloco {
  display: flex;
  width: 100%;
}

.validacao {
  position: absolute;
  inset: 0;
  width: 100%;
  opacity: 0;
  pointer-events: none;
}

.gatilho {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  min-width: 112px;
  min-height: 36px;
  padding: 0 12px;
  border: 1px solid var(--cor, var(--border));
  border-radius: var(--radius-btn);
  background: var(--tile);
  color: var(--cor-sel);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: border-color var(--dur-media), background-color var(--dur-media), box-shadow var(--dur-media);
}

/* Campo de formulário */
.campo .gatilho {
  min-height: 44px;
  padding: 0 12px;
  border-color: var(--border);
  background: var(--sel-bg, var(--ink));
  color: var(--text);
  font-size: 14px;
  font-weight: 500;
}

.campo .gatilho:hover:not(:disabled) {
  border-color: rgba(255, 255, 255, .2);
  background: var(--sel-bg, var(--ink));
}

.campo .gatilho:focus-visible,
.campo.aberto .gatilho {
  border-color: var(--accent);
}

.gatilho:hover:not(:disabled) {
  background: var(--surface-2);
}

.gatilho:focus-visible,
.aberto .gatilho {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(255, 106, 0, .22);
}

.gatilho:disabled {
  cursor: default;
  opacity: .85;
}

.valor {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Setinha desenhada com borda; gira ao abrir */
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

.lista {
  position: fixed;
  z-index: 1000;
  width: max-content;
  max-height: 240px;
  margin: 0;
  padding: 4px;
  overflow-y: auto;
  list-style: none;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-btn);
  box-shadow: 0 12px 28px rgba(0, 0, 0, .5);
}

.opcao {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 10px;
  border-radius: calc(var(--radius-btn) - 3px);
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color .12s, color .12s;
}

.opcao.ativa {
  background: var(--surface-2);
  color: var(--text);
}

.opcao.selecionada {
  color: var(--accent);
  font-weight: 700;
}

/* Check desenhado com borda */
.marca {
  flex-shrink: 0;
  width: 4px;
  height: 8px;
  margin-top: -2px;
  border-right: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  transform: rotate(45deg);
}

/* Animação: a lista desce com leve zoom e as opções entram em cascata */
.lista-enter-active {
  transition: opacity .16s ease, transform .18s var(--ease-saida);
}

.lista-leave-active {
  transition: opacity .12s ease, transform .12s ease;
}

.lista-enter-from,
.lista-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(.97);
}

.lista-enter-active .opcao {
  animation: opcao-entra .2s var(--ease-saida) backwards;
  animation-delay: calc(var(--i) * 28ms);
}

@keyframes opcao-entra {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .lista-enter-active,
  .lista-leave-active,
  .seta,
  .gatilho,
  .opcao {
    transition: none;
  }

  .lista-enter-active .opcao {
    animation: none;
  }
}
</style>
