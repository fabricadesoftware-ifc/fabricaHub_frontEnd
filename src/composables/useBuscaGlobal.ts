import { computed, ref, type Ref } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { useNoticias } from '@/composables/useNoticias'
import { useTarefas } from '@/composables/useTarefas'
import { useUsuarios } from '@/composables/useUsuarios'
import { useProjetosStore } from '@/stores/projetos'
import type { NomeIcone } from '@/components/global/IconeSvg.vue'

export interface ItemBusca {
  chave: string
  titulo: string
  detalhe: string
  para: RouteLocationRaw
}

export interface GrupoBusca {
  rotulo: string
  icone: NomeIcone
  itens: ItemBusca[]
}

const POR_GRUPO = 4

/** Tira acento e caixa para comparar. */
function normalizar(texto: string) {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

/** Divide o texto em antes / trecho achado / depois, para destacar o termo. */
export function partesDestaque(texto: string, termo: string) {
  const busca = normalizar(termo.trim())
  const i = busca ? normalizar(texto).indexOf(busca) : -1
  if (i < 0) return { antes: texto, trecho: '', depois: '' }
  return { antes: texto.slice(0, i), trecho: texto.slice(i, i + busca.length), depois: texto.slice(i + busca.length) }
}

/** Busca global (tarefas, projetos, pessoas e notícias) sobre os dados já em memória. */
export function useBuscaGlobal(termo: Ref<string>) {
  const tarefasFonte = useTarefas()
  const usuariosFonte = useUsuarios()
  const noticiasFonte = useNoticias()
  const projetos = useProjetosStore()

  const carregando = ref(false)
  let preparado = false

  /** Carrega as fontes na primeira vez que o campo recebe foco. */
  async function preparar() {
    if (preparado) return
    preparado = true
    carregando.value = true
    try {
      await Promise.all([tarefasFonte.carregar(), usuariosFonte.carregar(), noticiasFonte.carregar()])
    } finally {
      carregando.value = false
    }
  }

  const consulta = computed(() => normalizar(termo.value.trim()))
  const bate = (...campos: (string | undefined)[]) => campos.some((c) => c && normalizar(c).includes(consulta.value))
  const nomeProjeto = (id: number) => projetos.lista.find((p) => p.id === id)?.nome ?? ''

  const grupos = computed<GrupoBusca[]>(() => {
    if (!consulta.value) return []
    const resultado: GrupoBusca[] = [
      {
        rotulo: 'Tarefas',
        icone: 'tarefas',
        itens: tarefasFonte.tarefas.value
          .filter((t) => bate(t.titulo, t.branch))
          .slice(0, POR_GRUPO)
          .map((t) => ({
            chave: `t${t.id}`,
            titulo: t.titulo,
            detalhe: [nomeProjeto(t.idProjeto), t.status].filter(Boolean).join(' · '),
            para: { name: 'tarefa', params: { id: t.id } },
          })),
      },
      {
        rotulo: 'Projetos',
        icone: 'projetos',
        itens: projetos.lista
          .filter((p) => bate(p.nome, p.sigla, p.resumo, ...p.tecnologias))
          .slice(0, POR_GRUPO)
          .map((p) => ({
            chave: `p${p.id}`,
            titulo: p.nome,
            detalhe: `${p.status} · ${p.resumo}`,
            para: { name: 'projeto', params: { id: p.id } },
          })),
      },
      {
        rotulo: 'Pessoas',
        icone: 'membros',
        itens: usuariosFonte.usuarios.value
          .filter((u) => bate(u.nome, u.nomeCompleto, u.usuario))
          .slice(0, POR_GRUPO)
          .map((u) => ({
            chave: `u${u.id}`,
            titulo: u.nomeCompleto || u.nome,
            detalhe: `@${u.usuario} · ${u.funcao}`,
            para: { name: 'membro', params: { id: u.id } },
          })),
      },
      {
        rotulo: 'Notícias',
        icone: 'noticias',
        itens: noticiasFonte.noticias.value
          .filter((n) => bate(n.titulo, n.categoria, n.resumo))
          .slice(0, POR_GRUPO)
          .map((n) => ({
            chave: `n${n.id}`,
            titulo: n.titulo,
            detalhe: n.categoria,
            para: { name: 'noticia', params: { id: n.id } },
          })),
      },
    ]
    return resultado.filter((g) => g.itens.length)
  })

  const itens = computed(() => grupos.value.flatMap((g) => g.itens))

  return { carregando, preparar, grupos, itens }
}
