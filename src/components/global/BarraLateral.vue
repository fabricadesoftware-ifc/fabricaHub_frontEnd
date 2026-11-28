<script setup lang="ts">
import Cracha from '@/components/global/Cracha.vue'
import EsqueletoBarraLateral from '@/components/global/EsqueletoBarraLateral.vue'
import ItemMenu from '@/components/global/ItemMenu.vue'
import MarcaFabrica from '@/components/global/MarcaFabrica.vue'
import PortaEtiqueta from '@/components/global/PortaEtiqueta.vue'
import ProximaEntrega from '@/components/global/ProximaEntrega.vue'
import { useMenuLateral } from '@/composables/useMenuLateral'
import { useRole } from '@/composables/useRole'
import { useLogin } from '@/composables/useLogin'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const { trocarConta } = useLogin()
const { papel } = useRole()
const { carregando, secoes, proximaEntrega } = useMenuLateral()
</script>

<template>
  <aside class="barra-lateral" :aria-busy="carregando">
    <MarcaFabrica />

    <EsqueletoBarraLateral v-if="carregando" :papel="papel" />
    <p v-if="carregando" class="sr-only" role="status">Carregando o menu…</p>

    <nav v-else class="navegacao" aria-label="Menu principal">
      <section v-for="(secao, i) in secoes" :key="secao.etiqueta" class="secao" :aria-labelledby="`secao-${i}`">
        <PortaEtiqueta :id="`secao-${i}`" :texto="secao.etiqueta" />
        <ul class="itens">
          <li v-for="item in secao.itens" :key="item.rotulo">
            <ItemMenu v-bind="item" />
          </li>
        </ul>
      </section>

      <ProximaEntrega v-if="proximaEntrega && papel !== 'admin'" v-bind="proximaEntrega" />
    </nav>

    <Cracha
      v-if="auth.usuario && !carregando"
      class="cracha"
      :nome="auth.usuario.nome"
      :funcao="auth.usuario.funcao"
      :online="auth.usuario.online"
      :cor="auth.usuario.cor"
      :papel="papel"
      @sair="trocarConta"
    />
  </aside>
</template>

<style scoped>
.barra-lateral {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding: 24px 20px;
  background: var(--sidebar);
  border-right: 1px solid var(--border);
}

.navegacao {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.secao {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.itens {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
}

.itens {
  gap: 2px;
}

.cracha {
  margin-top: auto;
}

/* No menu em tela cheia (mobile) não há borda lateral */
@media (max-width: 863px) {
  .barra-lateral {
    padding-top: 28px;
    border-right: 0;
  }
}
</style>
