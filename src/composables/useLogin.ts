import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { useAuthStore } from '@/stores/auth'

/** Ações de tela do login: entrar com GitHub e trocar de conta (também usado pelo botão Sair). */
export function useLogin() {
  const router = useRouter()
  const auth = useAuthStore()
  const { entrar, sair } = useAuth()

  const entrando = ref(false)

  /** Futuro: redireciona para o OAuth do GitHub. Por enquanto faz o login simulado e segue para o painel (ou /403). */
  async function entrarComGitHub() {
    if (entrando.value) return
    entrando.value = true
    try {
      await entrar()
      await router.replace(auth.autorizado ? { name: 'carregando' } : { name: 'acesso-negado' })
    } finally {
      entrando.value = false
    }
  }

  async function trocarConta() {
    sair()
    await router.push({ name: 'login' })
  }

  return { entrando, entrarComGitHub, trocarConta }
}
