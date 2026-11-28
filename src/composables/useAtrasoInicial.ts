import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * Para telas cujos dados já estão em memória: mantém `carregando` ligado por um instante,
 * para o esqueleto aparecer e a tela não "piscar" ao abrir.
 */
export function useAtrasoInicial(ms = 450) {
  const carregando = ref(true)
  let timer: ReturnType<typeof setTimeout> | undefined

  onMounted(() => {
    timer = setTimeout(() => (carregando.value = false), ms)
  })
  onBeforeUnmount(() => clearTimeout(timer))

  return { carregando }
}
