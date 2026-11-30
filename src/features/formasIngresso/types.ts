
export type FormaIngressoId = 'prouni' | 'sisu' | 'fies' | 'enem'

export interface EtapaIngresso {
  titulo: string
  descricao: string
}

export interface PrazoIngresso {
  titulo: string
  // Fim das chaves dos eventos do calendário da API (ex.: "prova-1" para "enem-2026-prova-1").
  // Sem chaves, ou sem evento na API, o prazo fica "A definir".
  chavesCalendario?: string[]
}

export type SituacaoPrazo = 'concluido' | 'atual' | 'futuro' | 'sem-data'

// O prazo com as datas que vieram do calendário
export interface PrazoComDatas {
  titulo: string
  inicio: string | null
  fim: string | null
  situacao: SituacaoPrazo
}

export interface IndicadorIngresso {
  titulo: string
  valor: string
}

export interface LinkOficial {
  titulo: string
  url: string
  descricao: string
}

export interface FormaIngresso {
  id: FormaIngressoId
  // Começo das chaves dos eventos dessa forma no calendário (ex.: "enem")
  prefixoCalendario?: string
  nome: string
  subtitulo: string
  categoria: string
  atualizadoEm: string
  descricao: string
  linksOficiais: LinkOficial[]
  indicadores: IndicadorIngresso[]
  requisitos: string[]
  etapas: EtapaIngresso[]
  prazos: PrazoIngresso[]
  perguntasFrequentes: {
    pergunta: string
    resposta: string
  }[]
}
