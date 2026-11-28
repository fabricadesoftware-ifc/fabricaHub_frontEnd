<script setup lang="ts">
import EsqueletoBloco from '@/components/global/EsqueletoBloco.vue'

/**
 * Esqueleto das telas de sistema (Cadastros, Tags, Logs, Arquivos, Permissões).
 * Vai dentro de `.sistema`, logo abaixo do cabeçalho, e copia o formato de cada tela.
 */
withDefaults(defineProps<{ variante?: 'tabela' | 'cards' | 'matriz' | 'arquivos' | 'logs'; linhas?: number }>(), {
  variante: 'tabela',
  linhas: 6,
})
</script>

<template>
  <div class="esqueleto-sistema" aria-busy="true">
    <p class="sr-only" role="status">Carregando…</p>

    <!-- Cartões (Tags de acesso): abas e grade de tickets -->
    <template v-if="variante === 'cards'">
      <div class="faixa-abas" aria-hidden="true">
        <EsqueletoBloco v-for="i in 3" :key="i" largura="84px" altura="40px" raio="8px" />
      </div>
      <div class="tags-grid" aria-hidden="true">
        <div v-for="i in 6" :key="i" class="painel-sis ticket-esqueleto">
          <div class="linha-entre"><EsqueletoBloco largura="90px" altura="16px" /><EsqueletoBloco largura="54px" altura="18px" raio="999px" /></div>
          <EsqueletoBloco largura="80%" altura="12px" />
          <EsqueletoBloco altura="34px" raio="6px" />
          <EsqueletoBloco largura="50%" altura="10px" />
        </div>
      </div>
    </template>

    <!-- Matriz (Permissões): resumo por papel e tabela -->
    <template v-else-if="variante === 'matriz'">
      <div class="resumo-papeis" aria-hidden="true">
        <div v-for="i in 3" :key="i" class="painel-sis coluna">
          <EsqueletoBloco largura="90px" altura="14px" />
          <EsqueletoBloco altura="10px" />
          <EsqueletoBloco largura="70%" altura="10px" />
        </div>
      </div>
      <div class="painel-sis coluna" aria-hidden="true">
        <div v-for="i in linhas + 2" :key="i" class="linha-tabela matriz-linha">
          <EsqueletoBloco :largura="i % 4 === 0 ? '30%' : '55%'" altura="12px" />
          <EsqueletoBloco largura="36px" altura="12px" />
          <EsqueletoBloco largura="36px" altura="12px" />
          <EsqueletoBloco largura="36px" altura="12px" />
        </div>
      </div>
    </template>

    <!-- Arquivos: área de envio, espaço usado e tabela -->
    <template v-else-if="variante === 'arquivos'">
      <div class="envio-grid" aria-hidden="true">
        <div class="painel-sis linha-entre"><EsqueletoBloco largura="55%" altura="40px" raio="8px" /><EsqueletoBloco largura="120px" altura="40px" raio="8px" /></div>
        <div class="painel-sis coluna"><EsqueletoBloco largura="50%" altura="10px" /><EsqueletoBloco altura="8px" raio="4px" /></div>
      </div>
      <div class="painel-sis coluna" aria-hidden="true">
        <div class="faixa-abas">
          <EsqueletoBloco v-for="i in 4" :key="i" largura="64px" altura="36px" raio="8px" />
        </div>
        <div v-for="i in linhas" :key="i" class="linha-tabela">
          <EsqueletoBloco largura="22px" altura="22px" raio="4px" />
          <EsqueletoBloco :largura="i % 2 ? '45%' : '35%'" altura="12px" />
          <EsqueletoBloco largura="60px" altura="12px" />
          <EsqueletoBloco largura="70px" altura="12px" />
        </div>
      </div>
    </template>

    <!-- Logs: filtros e fita de registros -->
    <template v-else-if="variante === 'logs'">
      <div class="painel-sis coluna" aria-hidden="true">
        <div class="faixa-abas"><EsqueletoBloco v-for="i in 5" :key="i" largura="72px" altura="36px" raio="8px" /></div>
        <div class="faixa-abas"><EsqueletoBloco v-for="i in 6" :key="i" largura="64px" altura="36px" raio="8px" /></div>
      </div>
      <div class="painel-sis coluna" aria-hidden="true">
        <div v-for="i in linhas + 2" :key="i" class="linha-tabela">
          <EsqueletoBloco largura="86px" altura="12px" />
          <EsqueletoBloco largura="64px" altura="18px" raio="999px" />
          <EsqueletoBloco :largura="i % 2 ? '40%' : '30%'" altura="12px" />
          <EsqueletoBloco largura="60px" altura="12px" />
        </div>
      </div>
    </template>

    <!-- Tabela (Cadastros): abas, campo de entrada e linhas -->
    <template v-else>
      <div class="faixa-abas" aria-hidden="true">
        <EsqueletoBloco v-for="i in 4" :key="i" largura="96px" altura="44px" raio="8px 8px 0 0" />
      </div>
      <div class="painel-sis coluna" aria-hidden="true">
        <EsqueletoBloco largura="120px" altura="16px" />
        <div class="faixa-abas"><EsqueletoBloco altura="44px" raio="8px" class="entrada-esq" /><EsqueletoBloco largura="130px" altura="44px" raio="8px" /></div>
        <div v-for="i in linhas" :key="i" class="linha-tabela">
          <EsqueletoBloco largura="22px" altura="12px" />
          <EsqueletoBloco :largura="i % 2 ? '40%' : '28%'" altura="12px" />
          <EsqueletoBloco largura="48px" altura="12px" />
          <EsqueletoBloco largura="70px" altura="12px" />
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.esqueleto-sistema {
  display: grid;
  gap: 22px;
  min-width: 0;
}

.coluna {
  display: grid;
  gap: 14px;
}

.faixa-abas {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.entrada-esq {
  flex: 1;
  min-width: 140px;
}

.linha-entre {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.linha-tabela {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 4px;
  border-top: 1px solid var(--border);
}

.matriz-linha {
  justify-content: space-between;
}

.ticket-esqueleto {
  display: grid;
  gap: 12px;
  background: var(--surface-2);
}
</style>
