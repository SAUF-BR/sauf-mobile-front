import { useEventosDoAno, type EventoCalendario } from '../calendario'
import { obterHojeIso } from '../../lib/utils'
import type { FormaIngresso, PrazoComDatas, SituacaoPrazo } from './types'

function situacao(inicio: string, fim: string, hoje: string): SituacaoPrazo {
  if (fim < hoje) return 'concluido'
  if (inicio <= hoje) return 'atual'
  return 'futuro'
}

// Junta os prazos da forma com os eventos do calendário da edição mais recente que a API tem.
// Ex.: "Aplicação das provas" do ENEM com chaves ["prova-1", "prova-2"] vira o período do
// enem-2026-prova-1 ao enem-2026-prova-2. Sem evento, o prazo fica sem data ("A definir").
export function montarPrazos(
  forma: FormaIngresso,
  eventos: EventoCalendario[],
  hoje = obterHojeIso(),
): PrazoComDatas[] {
  const prefixo = forma.prefixoCalendario
  const daForma = prefixo ? eventos.filter((evento) => evento.chave.startsWith(`${prefixo}-`)) : []
  const edicao = Math.max(...daForma.map((evento) => evento.anoReferencia))

  return forma.prazos.map((prazo) => {
    const chaves = (prazo.chavesCalendario ?? []).map((fim) => `${prefixo}-${edicao}-${fim}`)
    const doPrazo = daForma.filter((evento) => chaves.includes(evento.chave))

    if (doPrazo.length === 0) {
      return { titulo: prazo.titulo, inicio: null, fim: null, situacao: 'sem-data' }
    }

    const inicio = doPrazo.map((evento) => evento.inicio).sort()[0]
    const fim = doPrazo.map((evento) => evento.fim ?? evento.inicio).sort().at(-1) ?? inicio

    return {
      titulo: prazo.titulo,
      inicio,
      fim: fim === inicio ? null : fim,
      situacao: situacao(inicio, fim, hoje),
    }
  })
}

// Eventos do ano passado, deste e do próximo: uma edição (ex.: ENEM 2026) cruza a virada do ano
export function usePrazosForma(forma: FormaIngresso) {
  const ano = new Date().getFullYear()
  const consultas = [useEventosDoAno(ano - 1), useEventosDoAno(ano), useEventosDoAno(ano + 1)]

  const porId = new Map<string, EventoCalendario>()
  consultas.forEach((consulta) => consulta.data?.forEach((evento) => porId.set(evento.id, evento)))

  return {
    prazos: montarPrazos(forma, [...porId.values()]),
    carregando: consultas.some((consulta) => consulta.isPending),
  }
}
