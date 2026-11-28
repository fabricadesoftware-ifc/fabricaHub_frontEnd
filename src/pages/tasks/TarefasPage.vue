<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import CabecalhoPagina from '@/components/global/CabecalhoPagina.vue'
import EsqueletoBloco from '@/components/global/EsqueletoBloco.vue'
import CampoBusca from '@/components/global/CampoBusca.vue'
import EstadoErro from '@/components/global/EstadoErro.vue'
import EstadoVazio from '@/components/global/EstadoVazio.vue'
import CartaoTarefa from '@/components/tasks/CartaoTarefa.vue'
import ColunaQuadro from '@/components/tasks/ColunaQuadro.vue'
import EsqueletoQuadro from '@/components/tasks/EsqueletoQuadro.vue'
import SelectPersonalizado from '@/components/global/SelectPersonalizado.vue'
import FiltroProjetos from '@/components/tasks/FiltroProjetos.vue'
import { useMoverTarefa } from '@/composables/useMoverTarefa'
import { useQuadroTarefas } from '@/composables/useQuadroTarefas'
import { useProjetosStore } from '@/stores/projetos'
import { dataCabecalho } from '@/utils/datas'
import type { StatusTarefa, Tarefa } from '@/utils/tipos'

const props = defineProps<{ gestao?: boolean }>()

const rota = useRoute()
const projetos = useProjetosStore()
const { carregando, erro, carregar, tentarDeNovo, filtroProjeto, busca, projetosDoFiltro, temTarefas, colunas } =
  useQuadroTarefas(props.gestao)
const { movendo, erroMover, destinos, mover } = useMoverTarefa()

// Busca vinda do dashboard (?busca=...)
if (typeof rota.query.busca === 'string') busca.value = rota.query.busca

onMounted(carregar)

const aviso = ref('')

/** Mobile: o filtro por projeto vira um select ao lado da busca (0 = todos). */
const projetoEscolhido = computed({
  get: () => filtroProjeto.value ?? 0,
  set: (id: number) => {
    filtroProjeto.value = id || null
  },
})
const opcoesProjeto = computed(() => [
  { valor: 0, rotulo: 'Todos' },
  ...projetosDoFiltro.value.map((p) => ({ valor: p.id, rotulo: p.nome })),
])

/** Mobile: uma coluna por vez, escolhida nas abas (a primeira por padrão). */
const colunaEscolhida = ref<StatusTarefa | null>(null)
const colunaAtiva = computed(() => colunaEscolhida.value ?? colunas.value[0]?.status ?? null)

async function moverTarefa(tarefa: Tarefa, para: StatusTarefa) {
  const atualizada = await mover(tarefa, para)
  if (atualizada) aviso.value = `"${atualizada.titulo}" foi para ${para}.`
}

function projetoDe(id: number) {
  return projetos.lista.find((p) => p.id === id) ?? null
}
</script>

<template>
  <div class="pagina">
    <CabecalhoPagina class="surgir" :rotulo="`< QUADRO DE TAREFAS /> · ${dataCabecalho()}`" :titulo="gestao ? 'Todas as ' : 'Minhas '" destaque="tarefas">
      <template #acoes>
        <div class="busca-linha">
          <CampoBusca v-model="busca" class="busca" placeholder="Buscar tarefa ou branch..." label="Buscar tarefa ou branch" />
          <SelectPersonalizado
            v-model="projetoEscolhido"
            class="filtro-mobile"
            variante="campo"
            bloco
            rotulo="Filtrar por projeto"
            :opcoes="opcoesProjeto"
          />
        </div>
      </template>
    </CabecalhoPagina>

    <div class="barra surgir" style="--ordem: 1">
      <!-- Os chips dependem das tarefas: enquanto carrega, viram skeleton -->
      <div v-if="carregando" class="chips-esqueleto" aria-hidden="true">
        <EsqueletoBloco v-for="largura in ['72px', '150px', '104px', '112px']" :key="largura" :largura="largura" altura="36px" raio="999px" />
      </div>
      <FiltroProjetos v-else v-model="filtroProjeto" :projetos="projetosDoFiltro" />
    </div>

    <p v-if="erroMover" class="erro-mover" role="alert">{{ erroMover }}</p>
    <p class="sr-only" role="status">{{ aviso }}</p>

    <EsqueletoQuadro v-if="carregando" />
    <p v-if="carregando" class="sr-only" role="status">Carregando tarefas…</p>
    <EstadoErro v-else-if="erro" :mensagem="erro" @tentar-de-novo="tentarDeNovo" />
    <EstadoVazio
      v-else-if="!temTarefas"
      :titulo="gestao ? 'Nenhuma tarefa cadastrada.' : 'Você ainda não tem tarefas.'"
      :texto="gestao ? '' : 'Quando o líder do projeto te passar uma tarefa, ela aparece em A fazer.'"
    />
    <div v-else-if="colunas.length" class="abas-coluna surgir" style="--ordem: 2" role="tablist" aria-label="Colunas do quadro">
      <button
        v-for="coluna in colunas"
        :key="coluna.status"
        type="button"
        role="tab"
        class="aba"
        :class="{ ativa: coluna.status === colunaAtiva }"
        :aria-selected="coluna.status === colunaAtiva"
        @click="colunaEscolhida = coluna.status"
      >
        <span class="aba-titulo">{{ coluna.titulo }}</span>
        <span class="aba-qtd">{{ coluna.tarefas.length }}</span>
      </button>
    </div>

    <div v-if="!carregando && !erro && temTarefas" class="quadro">
      <ColunaQuadro
        v-for="(coluna, i) in colunas"
        class="surgir"
        :class="{ 'fora-mobile': coluna.status !== colunaAtiva }"
        :style="{ '--ordem': i + 2 }"
        :key="coluna.status"
        :titulo="coluna.titulo"
        :status="coluna.status"
        :quantidade="coluna.tarefas.length"
      >
        <TransitionGroup name="cartao" tag="div" class="lista-cartoes">
          <CartaoTarefa
          v-for="tarefa in coluna.tarefas"
          :key="tarefa.id"
          :tarefa="tarefa"
          :projeto="projetoDe(tarefa.idProjeto)"
          :destinos="gestao ? [] : destinos(tarefa)"
          :movendo="movendo === tarefa.id"
          @mover="moverTarefa(tarefa, $event)"
          />
        </TransitionGroup>
      </ColunaQuadro>
    </div>
  </div>
</template>

<style scoped>
.pagina {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.busca {
  width: min(340px, 100%);
}

.busca-linha {
  display: flex;
  gap: 8px;
}

.filtro-mobile {
  display: none;
}

.barra {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.chips-esqueleto {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.erro-mover {
  padding: 10px 14px;
  border: 1px solid rgba(255, 32, 32, .35);
  border-radius: var(--radius-btn);
  font-size: 13px;
  color: var(--brand-red);
}

.lista-cartoes {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.quadro {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  align-items: start;
  gap: 16px;
}

/* Abas de coluna: só no celular */
.abas-coluna {
  display: none;
}

@media (max-width: 599px) {
  .pagina {
    gap: 16px;
  }

  .busca-linha {
    width: calc(100vw - 32px);
  }

  .busca {
    flex: 1;
    width: auto;
    min-width: 0;
  }

  .filtro-mobile {
    display: flex;
    flex: 0 0 132px;
    width: 132px;
    --sel-bg: var(--surface);
  }

  /* O filtro por projeto agora é o select ao lado da busca */
  .barra {
    display: none;
  }

  .abas-coluna {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 4px;
    padding: 4px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-btn);
  }

  .aba {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    min-height: 48px;
    padding: 6px 2px;
    border: 0;
    border-radius: calc(var(--radius-btn) - 3px);
    background: transparent;
    color: var(--text-muted);
    cursor: pointer;
    transition: background-color var(--dur-media), color var(--dur-media);
  }

  .aba-titulo {
    max-width: 100%;
    overflow: hidden;
    font-size: 11px;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .aba-qtd {
    font-family: var(--font-mono);
    font-size: 15px;
    font-weight: 700;
  }

  .aba.ativa {
    background: var(--brand-orange);
    color: #fff;
  }

  .fora-mobile {
    display: none;
  }
}
</style>
