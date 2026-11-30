import { create } from 'axios'
import { converterErro } from './erros'

// Acima disso a requisição é cancelada e vira erro "tempo-esgotado"
const TEMPO_LIMITE_MS = 15_000

export const apiClient = create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: TEMPO_LIMITE_MS,
  // A sessão é um cookie HttpOnly criado pela API (ADR-005). No app, o networking nativo
  // (NSURLSession no iOS, OkHttp no Android) guarda e reenvia o cookie sozinho, como o
  // navegador faz no web; o JavaScript nunca lê nem guarda o token
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Todo erro sai daqui como ErroApi, com a mensagem pronta para o usuário (ADR-007)
apiClient.interceptors.response.use(
  (resposta) => resposta,
  (erro) => Promise.reject(converterErro(erro)),
)
