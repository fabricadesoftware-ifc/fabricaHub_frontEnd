<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import BarraLateral from '@/components/global/BarraLateral.vue'
import IconeSvg from '@/components/global/IconeSvg.vue'
import { logoFabrica } from '@/utils/logo'

const route = useRoute()
const menuAberto = ref(false)
const botaoMenu = ref<HTMLButtonElement | null>(null)
const botaoFechar = ref<HTMLButtonElement | null>(null)

/** Mesmo ponto de quebra do CSS (304 + 560 de conteúdo). */
const largeTela = window.matchMedia('(min-width: 864px)')

function abrirMenu() {
  menuAberto.value = true
  // Foco no botão de fechar quando o menu terminar de aparecer
  setTimeout(() => botaoFechar.value?.focus(), 50)
}

function fecharMenu(devolverFoco = false) {
  if (!menuAberto.value) return
  menuAberto.value = false
  if (devolverFoco) botaoMenu.value?.focus()
}

/** Clicar em qualquer link do menu fecha (inclusive o da página atual). */
function aoClicarNoMenu(evento: MouseEvent) {
  if ((evento.target as HTMLElement).closest('a')) fecharMenu()
}

function aoTeclar(evento: KeyboardEvent) {
  if (evento.key === 'Escape') fecharMenu(true)
}

function aoMudarTela() {
  if (largeTela.matches) fecharMenu()
}

// Trava a rolagem da página enquanto o menu cobre a tela
watch(menuAberto, (aberto) => {
  document.body.style.overflow = aberto ? 'hidden' : ''
})

watch(() => route.fullPath, () => fecharMenu())

onMounted(() => {
  window.addEventListener('keydown', aoTeclar)
  largeTela.addEventListener('change', aoMudarTela)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', aoTeclar)
  largeTela.removeEventListener('change', aoMudarTela)
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="app-layout">
    <a href="#conteudo" class="pular">Pular para o conteúdo</a>

    <header class="topo-mobile">
      <RouterLink to="/" class="marca-topo" aria-label="FabricaHUB, ir para o início">
        <img v-if="logoFabrica" :src="logoFabrica" alt="" width="44" height="30" class="logo-topo" />
        <span class="nome-topo">Fabrica<span class="hub">HUB</span></span>
      </RouterLink>
      <button
        ref="botaoMenu"
        type="button"
        class="botao-menu"
        aria-label="Abrir menu"
        aria-controls="menu-principal"
        :aria-expanded="menuAberto"
        @click="abrirMenu"
      >
        <IconeSvg nome="menu" :tamanho="22" />
      </button>
    </header>

    <div id="menu-principal" class="menu" :class="{ aberto: menuAberto }" @click="aoClicarNoMenu">
      <button ref="botaoFechar" type="button" class="fechar-menu" aria-label="Fechar menu" @click="fecharMenu(true)">
        <IconeSvg nome="fechar" :tamanho="22" />
      </button>
      <BarraLateral class="barra" />
    </div>

    <main id="conteudo" class="conteudo" tabindex="-1">
      <RouterView v-slot="{ Component, route: rota }">
        <Transition name="pagina" mode="out-in">
          <component :is="Component" :key="rota.path" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  flex-wrap: wrap;
  align-content: stretch;
  min-height: 100vh;
  min-height: 100dvh;
  background: var(--ink);
}

/* Desktop: sidebar fixa na tela; só o conteúdo dela rola, se não couber */
.menu {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  flex: 1 1 304px;
  align-self: flex-start;
  max-width: 304px;
  height: 100vh;
  height: 100dvh;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.barra {
  flex: 1 1 auto;
}

.topo-mobile,
.fechar-menu {
  display: none;
}

.conteudo {
  flex: 999 1 560px;
  min-width: 0;
  padding: 32px clamp(16px, 4vw, 40px);
}

.conteudo:focus {
  outline: none;
}

.pular {
  position: absolute;
  left: 12px;
  top: -60px;
  z-index: 10;
  padding: 10px 14px;
  border-radius: var(--radius-btn);
  background: var(--brand-orange);
  color: #fff;
  font-weight: 600;
}

.pular:focus {
  top: 12px;
}

/* Abaixo de 864px (304 + 560): barra superior com hambúrguer e menu em tela cheia */
@media (max-width: 863px) {
  .app-layout {
    align-content: flex-start;
  }

  .topo-mobile {
    position: sticky;
    top: 0;
    z-index: 20;
    display: flex;
    flex: 0 0 100%;
    align-items: center;
    justify-content: space-between;
    height: 60px;
    padding: 0 12px 0 16px;
    background: var(--sidebar);
    border-bottom: 1px solid var(--border);
  }

  .marca-topo {
    display: flex;
    align-items: center;
    gap: 10px;
    color: var(--text);
    text-decoration: none;
  }

  .logo-topo {
    width: 44px;
    height: 30px;
    object-fit: contain;
  }

  .nome-topo {
    font-family: var(--font-mono);
    font-size: 17px;
    font-weight: 800;
  }

  .hub {
    color: var(--brand-orange);
  }

  .botao-menu,
  .fechar-menu {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 1px solid var(--border);
    border-radius: var(--radius-btn);
    background: var(--surface);
    color: var(--text);
    cursor: pointer;
    transition: background-color var(--dur-media), border-color var(--dur-media);
  }

  .botao-menu:hover,
  .fechar-menu:hover {
    background: var(--surface-2);
  }

  /* Menu cobre a tela inteira: desce com fade e os itens rolam por dentro */
  .menu {
    position: fixed;
    inset: 0;
    z-index: 100;
    flex: none;
    width: 100%;
    max-width: none;
    height: 100dvh;
    background: var(--sidebar);
    opacity: 0;
    visibility: hidden;
    transform: translateY(-16px);
    transition: opacity var(--dur-media) ease, transform var(--dur-lenta) var(--ease-saida), visibility 0s linear var(--dur-lenta);
  }

  .menu.aberto {
    opacity: 1;
    visibility: visible;
    transform: none;
    transition-delay: 0s;
  }

  .fechar-menu {
    position: absolute;
    top: 16px;
    right: 16px;
    z-index: 2;
  }

  .conteudo {
    padding: 24px 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .menu {
    transition: none;
    transform: none;
  }
}
</style>
