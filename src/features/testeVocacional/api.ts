import { simularRequisicao } from '../../lib/api/mock'
import { descricaoAreaMock, perguntasMock } from './mocks'
import type { Pergunta, ProgressoTeste, ResultadoTeste } from './types'
import { calcularAfinidades, contarRespondidas } from './utils'

// Simula o progresso salvo no servidor; sai junto com os mocks. No web fica no
// localStorage; no app fica em memória (vale até fechar o app), porque a API real
// (TR-364) vai guardar o progresso na conta.
let progressoSalvo: ProgressoTeste = { respostas: {}, atualizadoEm: null }
let resultadoSalvo: ResultadoTeste | null = null

export async function getQuestionario(): Promise<Pergunta[]> {
  // TODO: trocar pelo endpoint real quando o contrato com a API estiver definido
  // const { data } = await apiClient.get<Pergunta[]>(endpoints.testeVocacional.perguntas)
  // return data
  return simularRequisicao(perguntasMock)
}

export async function getProgressoTeste(): Promise<ProgressoTeste> {
  // TODO: trocar pelo endpoint real quando o contrato com a API estiver definido
  // const { data } = await apiClient.get<ProgressoTeste>(endpoints.testeVocacional.progresso)
  // return data
  return simularRequisicao(progressoSalvo)
}

export type SalvarRespostaParams = {
  perguntaId: string
  alternativaId: string | null
}

export async function salvarResposta({
  perguntaId,
  alternativaId,
}: SalvarRespostaParams): Promise<ProgressoTeste> {
  // TODO: trocar pelo endpoint real quando o contrato com a API estiver definido
  // const { data } = await apiClient.put<ProgressoTeste>(
  //   endpoints.testeVocacional.resposta(perguntaId),
  //   { alternativaId },
  // )
  // return data
  progressoSalvo = {
    respostas: { ...progressoSalvo.respostas, [perguntaId]: alternativaId },
    atualizadoEm: new Date().toISOString(),
  }
  const progresso = progressoSalvo

  return simularRequisicao(progresso)
}

export async function getResultadoTeste(): Promise<ResultadoTeste | null> {
  // TODO: trocar pelo endpoint real quando o contrato com a API estiver definido
  // const { data } = await apiClient.get<ResultadoTeste>(endpoints.testeVocacional.resultado)
  // return data  (tratar 404 como null)
  return simularRequisicao(resultadoSalvo)
}

export async function finalizarTeste(): Promise<ResultadoTeste> {
  // TODO: trocar pelo endpoint real quando o contrato com a API estiver definido
  // const { data } = await apiClient.post<ResultadoTeste>(endpoints.testeVocacional.resultado)
  // return data
  const { respostas } = progressoSalvo
  const afinidades = calcularAfinidades(perguntasMock, respostas)
  const areaPrincipal = afinidades[0].area
  const resultado: ResultadoTeste = {
    areaPrincipal,
    descricao: descricaoAreaMock[areaPrincipal],
    afinidades,
    totalRespostas: contarRespondidas(respostas),
    concluidoEm: new Date().toISOString(),
  }

  resultadoSalvo = resultado

  return simularRequisicao(resultado)
}

export async function refazerTeste(): Promise<void> {
  // TODO: trocar pelo endpoint real quando o contrato com a API estiver definido
  // await apiClient.delete(endpoints.testeVocacional.progresso)
  progressoSalvo = { respostas: {}, atualizadoEm: null }
  resultadoSalvo = null

  return simularRequisicao(undefined)
}
