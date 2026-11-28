<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, useTemplateRef } from 'vue'
import { useRouter } from 'vue-router'
import IconeSvg from '@/components/global/IconeSvg.vue'
import { partesDestaque, useBuscaGlobal, type ItemBusca } from '@/composables/useBuscaGlobal'

const router = useRouter()
const id = useId()
const raiz = ref<HTMLElement | null>(null)
const campo = useTemplateRef<HTMLInputElement>('campo')

const termo = ref('')
const expandida = ref(false)
const aberto = ref(false)
const ativo = ref(-1)

const { carregando, preparar, grupos, itens } = useBuscaGlobal(termo)

const temTermo = computed(() => termo.value.trim().length > 0)
const mostrar = computed(() => aberto.value && temTermo.value)
const idItem = (chave: string) => `${id}-${chave}`

/** Posição de cada item na lista plana (para o teclado). */
const indices = computed(() => {
  const mapa = new Map<string, number>()
  itens.value.forEach((item, i) => mapa.set(item.chave, i))
  return mapa
})

/** Abre o campo (e foca nele). */
async function expandir() {
  expandida.value = true
  aberto.value = true
  preparar()
  await nextTick()
  campo.value?.focus()
}

/** Fecha o painel e volta a ser só o ícone. */
function recolher() {
  expandida.value = false
  aberto.value = false
  ativo.value = -1
  termo.value = ''
}

function alternar() {
  if (expandida.value) recolher()
  else expandir()
}

function abrir() {
  aberto.value = true
  preparar()
}

function ir(item: ItemBusca) {
  recolher()
  router.push(item.para)
}

/** Sem item selecionado, Enter abre o quadro de tarefas já filtrado. */
function irParaTarefas() {
  const busca = termo.value.trim()
  recolher()
  router.push({ name: 'tarefas', query: busca ? { busca } : {} })
}

function rolarAteAtivo() {
  nextTick(() => {
    const item = itens.value[ativo.value]
    if (item) document.getElementById(idItem(item.chave))?.scrollIntoView({ block: 'nearest' })
  })
}

function aoTeclar(evento: KeyboardEvent) {
  if (evento.key === 'Escape') {
    if (expandida.value) {
      evento.preventDefault()
      recolher()
    }
    return
  }
  if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
    if (!temTermo.value) return
    evento.preventDefault()
    if (!aberto.value) return abrir()
    const total = itens.value.length
    if (!total) return
    ativo.value = (ativo.value + (evento.key === 'ArrowDown' ? 1 : -1) + total) % total
    rolarAteAtivo()
    return
  }
  if (evento.key === 'Enter') {
    evento.preventDefault()
    const item = itens.value[ativo.value]
    if (item) ir(item)
    else if (temTermo.value) irParaTarefas()
  }
}

function aoDigitar() {
  ativo.value = itens.value.length ? 0 : -1
  if (!aberto.value) abrir()
}

function aoClicarFora(evento: PointerEvent) {
  if (expandida.value && !raiz.value?.contains(evento.target as Node)) recolher()
}

/** Ctrl K (ou ⌘K) abre a busca de qualquer lugar. */
function atalho(evento: KeyboardEvent) {
  if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 'k') {
    evento.preventDefault()
    expandir()
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', aoClicarFora)
  window.addEventListener('keydown', atalho)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', aoClicarFora)
  window.removeEventListener('keydown', atalho)
})
</script>

<template>
  <div ref="raiz" class="busca-global" :class="{ expandida }" @keydown="aoTeclar" @input="aoDigitar">
    <Transition name="cortina">
      <div v-if="expandida" class="cortina" aria-hidden="true" @click="recolher" />
    </Transition>

    <div class="caixa">
      <button type="button" class="lupa" :aria-label="expandida ? 'Fechar busca' : 'Abrir busca'" :aria-expanded="expandida" @click="alternar">
        <IconeSvg nome="busca" :tamanho="18" />
      </button>
      <input
        ref="campo"
        v-model="termo"
        type="search"
        placeholder="Buscar tarefas, projetos, pessoas…"
        aria-label="Busca geral"
        :tabindex="expandida ? 0 : -1"
        @focus="abrir"
      />
      <kbd class="atalho" aria-hidden="true">Esc</kbd>
    </div>

    <Transition name="painel">
      <div v-if="mostrar" class="painel" role="listbox" :aria-label="`Resultados para ${termo}`">
        <p v-if="carregando && !itens.length" class="estado" role="status">
          <span class="giro" aria-hidden="true" /> Buscando…
        </p>

        <p v-else-if="!itens.length" class="estado" role="status">
          <IconeSvg nome="busca" :tamanho="18" />
          <span>Nada encontrado para <strong>“{{ termo.trim() }}”</strong></span>
        </p>

        <template v-else>
          <section v-for="grupo in grupos" :key="grupo.rotulo" class="grupo">
            <h3 class="grupo-titulo">{{ grupo.rotulo }}</h3>
            <ul class="itens">
              <li
                v-for="item in grupo.itens"
                :id="idItem(item.chave)"
                :key="item.chave"
                class="item"
                :class="{ ativo: indices.get(item.chave) === ativo }"
                role="option"
                :aria-selected="indices.get(item.chave) === ativo"
                :style="{ '--i': indices.get(item.chave) }"
                @pointermove="ativo = indices.get(item.chave) ?? -1"
                @click="ir(item)"
              >
                <span class="icone"><IconeSvg :nome="grupo.icone" :tamanho="16" /></span>
                <span class="textos">
                  <span class="titulo">
                    <template v-for="p in [partesDestaque(item.titulo, termo)]" :key="item.chave">
                      {{ p.antes }}<mark v-if="p.trecho">{{ p.trecho }}</mark>{{ p.depois }}
                    </template>
                  </span>
                  <span class="detalhe">{{ item.detalhe }}</span>
                </span>
                <span class="entrar" aria-hidden="true">↵</span>
              </li>
            </ul>
          </section>

          <p class="rodape" aria-hidden="true">
            <span><kbd>↑</kbd><kbd>↓</kbd> navegar</span>
            <span><kbd>↵</kbd> abrir</span>
            <span><kbd>esc</kbd> fechar</span>
          </p>
        </template>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* Ocupa só o espaço de um ícone; o campo se abre por cima, para a esquerda */
.busca-global {
  position: relative;
  flex-shrink: 0;
  width: 44px;
  height: 44px;
}

.caixa {
  position: absolute;
  top: 0;
  right: 0;
  z-index: 41;
  display: flex;
  align-items: center;
  width: 44px;
  height: 44px;
  overflow: hidden;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-btn);
  transition: width var(--dur-lenta) var(--ease-saida), border-color var(--dur-media), background-color var(--dur-media);
}

.caixa:hover {
  background: var(--surface-2);
}

.expandida .caixa {
  width: min(380px, calc(100vw - 32px));
  border-color: var(--accent);
  background: var(--surface);
}

.lupa {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  transition: color var(--dur-media);
}

.lupa:hover {
  color: var(--text);
}

.expandida .lupa {
  color: var(--accent);
}

input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0;
  background: transparent;
  border: 0;
  outline: 0;
  font-size: 14px;
  opacity: 0;
  transition: opacity var(--dur-media) .08s;
}

.expandida input {
  opacity: 1;
}

input::placeholder {
  color: var(--text-subtle);
}

.atalho {
  flex-shrink: 0;
  margin-right: 10px;
  padding: 2px 6px;
  border: 1px solid rgba(255, 255, 255, .12);
  border-radius: 4px;
  background: var(--tile);
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
  opacity: 0;
  transition: opacity var(--dur-media) .1s;
}

.expandida .atalho {
  opacity: 1;
}

.painel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 40;
  width: min(380px, calc(100vw - 32px));
  max-height: min(70vh, 460px);
  padding: 6px;
  overflow-y: auto;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-btn);
  box-shadow: 0 16px 36px rgba(0, 0, 0, .55);
  transform-origin: top center;
}

.estado {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 22px 12px;
  font-size: 13px;
  color: var(--text-muted);
}

.estado strong {
  color: var(--text);
  font-weight: 600;
}

.giro {
  width: 14px;
  height: 14px;
  border: 2px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: girar .7s linear infinite;
}

@keyframes girar {
  to {
    transform: rotate(360deg);
  }
}

.grupo + .grupo {
  margin-top: 4px;
  padding-top: 4px;
  border-top: 1px solid var(--border);
}

.grupo-titulo {
  padding: 8px 10px 4px;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .14em;
  text-transform: uppercase;
  color: var(--text-subtle);
}

.itens {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
  border-radius: calc(var(--radius-btn) - 2px);
  cursor: pointer;
  transition: background-color .12s;
}

.item.ativo {
  background: var(--surface-2);
}

.icone {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: var(--tile);
  color: var(--text-muted);
  transition: background-color .12s, color .12s, transform var(--dur-media) var(--ease-saida);
}

.item.ativo .icone {
  background: var(--brand-orange);
  color: #fff;
  transform: scale(1.06);
}

.textos {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.titulo {
  overflow: hidden;
  font-size: 13.5px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.detalhe {
  overflow: hidden;
  font-size: 11.5px;
  color: var(--text-subtle);
  text-overflow: ellipsis;
  white-space: nowrap;
}

mark {
  padding: 0 1px;
  border-radius: 3px;
  background: rgba(255, 106, 0, .25);
  color: var(--accent);
}

.entrar {
  flex-shrink: 0;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-subtle);
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity .12s, transform var(--dur-media) var(--ease-saida);
}

.item.ativo .entrar {
  opacity: 1;
  transform: none;
}

.rodape {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 4px;
  padding: 8px 10px 4px;
  border-top: 1px solid var(--border);
  font-size: 11px;
  color: var(--text-subtle);
}

kbd:not(.atalho) {
  margin-right: 4px;
  padding: 1px 5px;
  border: 1px solid rgba(255, 255, 255, .12);
  border-radius: 4px;
  background: var(--tile);
  font-family: var(--font-mono);
  font-size: 10px;
}

/* Painel: desce com leve zoom; os itens entram em cascata */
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

.painel-enter-active .item {
  animation: item-entra .22s var(--ease-saida) backwards;
  animation-delay: calc(var(--i) * 24ms);
}

@keyframes item-entra {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .caixa,
  .lupa,
  input,
  .atalho,
  .icone,
  .entrar,
  .painel-enter-active,
  .painel-leave-active {
    transition: none;
  }

  .painel-enter-active .item,
  .giro {
    animation: none;
  }
}

@media (max-width: 599px) {
  .rodape {
    display: none;
  }
}

.cortina {
  display: none;
}

/* Mobile: aberta, a busca vira uma barra de ponta a ponta por cima do cabeçalho */
@media (max-width: 863px) {
  .cortina {
    position: fixed;
    inset: 0;
    z-index: 108;
    display: block;
    background: rgba(0, 0, 0, .6);
    backdrop-filter: blur(2px);
  }

  .cortina-enter-active,
  .cortina-leave-active {
    transition: opacity var(--dur-media) ease;
  }

  .cortina-enter-from,
  .cortina-leave-to {
    opacity: 0;
  }

  .expandida .caixa {
    position: fixed;
    top: 8px;
    right: 12px;
    left: 12px;
    z-index: 110;
    width: auto;
  }

  .painel {
    position: fixed;
    top: 60px;
    right: 12px;
    left: 12px;
    z-index: 109;
    width: auto;
    max-height: calc(100dvh - 76px);
  }
}
</style>
