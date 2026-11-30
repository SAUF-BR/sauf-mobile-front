import type { GrauAcademico, Modalidade, OrdemCursos } from '@/features/cursos'

// Filtros da listagem de cursos. Ficam nos parâmetros da rota (/cursos?area=…), como a URL
// do web: a busca da Home e o "Ver os cursos" da universidade abrem a lista já filtrada,
// e o sheet de filtros devolve a escolha pelo mesmo caminho.
export type ParametrosCursos = {
  busca?: string
  ordem?: OrdemCursos
  universidade?: string
  area?: string
  modalidade?: Modalidade
  grau?: GrauAcademico
  duracao?: '8' | '10' | '12'
  notaCorte?: string
}

export const CHAVES_FILTRO = ['area', 'modalidade', 'grau', 'duracao', 'notaCorte', 'universidade'] as const

export const NOTA_CORTE_MIN = 400
export const NOTA_CORTE_MAX = 850

export const OPCOES_MODALIDADE: { valor: Modalidade; rotulo: string }[] = [
  { valor: 'presencial', rotulo: 'Presencial' },
  { valor: 'semipresencial', rotulo: 'Semipresencial' },
  { valor: 'ead', rotulo: 'A distância (EaD)' },
]

export const OPCOES_GRAU: { valor: GrauAcademico; rotulo: string }[] = [
  { valor: 'bacharelado', rotulo: 'Bacharelado' },
  { valor: 'licenciatura', rotulo: 'Licenciatura' },
  { valor: 'tecnologo', rotulo: 'Tecnólogo' },
]

export const OPCOES_DURACAO: { valor: NonNullable<ParametrosCursos['duracao']>; rotulo: string }[] = [
  { valor: '8', rotulo: 'Até 8 semestres' },
  { valor: '10', rotulo: 'Até 10 semestres' },
  { valor: '12', rotulo: 'Até 12 semestres' },
]

// Relevância = oferecidos em mais universidades primeiro, como os destaques da Home
export const OPCOES_ORDEM: { valor: OrdemCursos; rotulo: string }[] = [
  { valor: 'relevancia', rotulo: 'Relevância' },
  { valor: 'nota-corte-desc', rotulo: 'Maior nota de corte' },
  { valor: 'nota-corte-asc', rotulo: 'Menor nota de corte' },
  { valor: 'nome', rotulo: 'Nome (A–Z)' },
  { valor: 'duracao', rotulo: 'Menor duração' },
]

export function paraApi(parametros: ParametrosCursos) {
  return {
    busca: parametros.busca,
    ordem: parametros.ordem,
    universidade: parametros.universidade,
    area: parametros.area,
    modalidade: parametros.modalidade,
    grau: parametros.grau,
    duracaoSemestres: parametros.duracao ? Number(parametros.duracao) : undefined,
    notaCorteMax: parametros.notaCorte ? Number(parametros.notaCorte) : undefined,
  }
}

export function contarFiltros(parametros: ParametrosCursos) {
  return CHAVES_FILTRO.filter((chave) => Boolean(parametros[chave])).length
}
