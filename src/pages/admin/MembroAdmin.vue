<script setup lang="ts">
import SelectPersonalizado from '@/components/global/SelectPersonalizado.vue'
import { computed, ref, reactive, useTemplateRef } from 'vue'
import { catalogo } from '@/api/cadastros'
import BotaoBase from '@/components/global/BotaoBase.vue'
import EstadoVazio from '@/components/global/EstadoVazio.vue'
import { useRoute } from 'vue-router'
import PaginaGestao from '@/components/global/PaginaGestao.vue'
import RodapeGestao from '@/components/global/RodapeGestao.vue'
import CartaoSecao from '@/components/global/CartaoSecao.vue'
import { fontesGestao as fontes, useCargaGestao, useEdicaoGestao } from '@/composables/useGestao'
const id = Number(useRoute().params.id)
const { salvarMembro, ocupado, aviso } = useEdicaoGestao()
const form = reactive({ nome: '', nomeCompleto: '', curso: '', area: '', funcao: '', ativo: true, isSuper: false, tags: [] as string[] })
const { dado, carregando, erro, carregar } = useCargaGestao(async () => {
  const [membros, tags] = await Promise.all([fontes.membros(), fontes.tags()])
  const m = membros.find((m) => m.id === id)
  if (!m) return null
  const { nome, nomeCompleto, curso, funcao, ativo, isSuper } = m
  Object.assign(form, { area: m.area ?? funcao, nome, nomeCompleto, curso, funcao, ativo, isSuper, tags: m.tags ?? [] })
  return { m, tags }
})
const dialogo = useTemplateRef<HTMLDialogElement>('dialogo')
const tag = ref('')
const disponiveis = computed(() => dado.value?.tags.filter((t) => !form.tags.includes(t)) ?? [])
function abrirDialogo() {
  tag.value = ''
  dialogo.value?.showModal()
}

function associar() {
  if (!disponiveis.value.includes(tag.value)) return
  form.tags.push(tag.value)
  dialogo.value?.close()
}
function remover(tag: string) {
  if (window.confirm('Remover a tag ' + tag + ' deste membro?')) form.tags = form.tags.filter((t) => t !== tag)
}
</script>
<template>
  <PaginaGestao
    titulo="Editar membro"
    rotulo="FICHA DO MEMBRO"
    :carregando="carregando"
    :erro="erro"
    :vazio="!dado ? 'Membro não encontrado.' : ''"
    @recarregar="carregar"
  >
    <form v-if="dado" @submit.prevent="salvarMembro(id, { ...form, tags: [...form.tags] })">
      <CartaoSecao rotulo="[01] IDENTIFICAÇÃO" :titulo="'@' + dado.m.usuario">
        <div class="grade">
          <label class="campo">
            Nome completo
            <input v-model.trim="form.nomeCompleto" required />
          </label>
          <label class="campo">
            Nome no crachá
            <input v-model.trim="form.nome" required />
          </label>
          <label class="campo">
            Curso
            <SelectPersonalizado v-model="form.curso" variante="campo" bloco obrigatorio rotulo="Curso" :opcoes="catalogo.Cursos" />
          </label>
          <label class="campo">
            Função
            <SelectPersonalizado v-model="form.funcao" variante="campo" bloco obrigatorio rotulo="Função" :opcoes="catalogo.Funções" />
          </label>
          <label class="campo">Área
            <SelectPersonalizado v-model="form.area" variante="campo" bloco rotulo="Área" :opcoes="catalogo.Áreas" />
          </label>
        </div>
      </CartaoSecao>
      <CartaoSecao rotulo="[02] ACESSO">
        <div class="grade">
          <label class="campo">
            Status
            <SelectPersonalizado
              v-model="form.ativo"
              variante="campo"
              bloco
              rotulo="Status"
              :opcoes="[{ valor: true, rotulo: 'Ativo' }, { valor: false, rotulo: 'Inativo' }]"
            />
          </label>
          <label class="campo">
            Papel de acesso
            <SelectPersonalizado
              v-model="form.isSuper"
              variante="campo"
              bloco
              rotulo="Papel de acesso"
              :opcoes="[{ valor: false, rotulo: 'Membro' }, { valor: true, rotulo: 'Administrador' }]"
            />
          </label>
        </div>
        <small>A liderança é atribuída na ficha de cada projeto.</small>
      </CartaoSecao>
      <CartaoSecao rotulo="[03] TAGS">
        <template #acao>
          <BotaoBase
            variante="secundario"
            :disabled="!disponiveis.length"
            @click="abrirDialogo"
          >
            Associar tag
          </BotaoBase>
        </template>
        <EstadoVazio v-if="!form.tags.length" compacto titulo="Nenhuma tag associada." />
        <div v-for="t in form.tags" :key="t" class="linha">
          <strong class="identidade">{{ t }}</strong>
          <BotaoBase variante="secundario" @click="remover(t)">Remover</BotaoBase>
        </div>
      </CartaoSecao>
      <RodapeGestao :ocupado="ocupado" :aviso="aviso" volta="admin-membros" />
    </form>
    <dialog ref="dialogo" aria-labelledby="titulo-tag">
      <form @submit.prevent="associar">
        <h2 id="titulo-tag">Associar tag</h2>
        <label class="campo">
          Tag
          <SelectPersonalizado v-model="tag" variante="campo" bloco obrigatorio rotulo="Tag" placeholder="Selecione uma tag" :opcoes="disponiveis" />
        </label>
        <div class="botoes">
          <BotaoBase variante="secundario" @click="dialogo?.close()">Cancelar</BotaoBase>
          <BotaoBase tipo="submit">Associar</BotaoBase>
        </div>
      </form>
    </dialog>
  </PaginaGestao>
</template>
