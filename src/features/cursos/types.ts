export type GrauAcademico = 'bacharelado' | 'licenciatura' | 'tecnologo'
export type Modalidade = 'presencial' | 'semipresencial' | 'ead'

export interface DetalhesCurso {
  descricao: string
  areasAtuacao: string[]
}

export interface Curso {
  id: string
  nome: string
  area: string
  graus: GrauAcademico[]
  modalidades: Modalidade[]
  duracaoSemestresMin: number | null
  duracaoSemestresMax: number | null
  imagemUrl: string | null
  notaCorteSisu: number | null
  totalUniversidades: number
  detalhes?: DetalhesCurso
}

// Grau da oferta como a API devolve (a página pode ter bacharelado e licenciatura juntos)
export type GrauOferta = GrauAcademico | 'bacharelado_e_licenciatura'

// Uma página de curso no site de uma universidade (D-34 da API)
export interface OfertaCurso {
  id: string
  curso: { id: string; nome: string }
  universidade: { id: string; nome: string; sigla: string | null; tipo: 'publica' | 'privada' | null }
  nomeNoSite: string
  opcoes: { grau: GrauOferta; turno: string | null }[]
  modalidade: Modalidade | null
  // Texto puro do site: \n entre linhas e \n\n entre parágrafos; null sem a seção (D-37)
  sobre: string | null
  mercadoTrabalho: string | null
  duracaoTexto: string | null
  duracaoSemestres: number | null
  uf: string | null
  cidade: string | null
  vagas: number | null
  gratuito: boolean | null
  // Página oficial do curso no site da universidade, de onde vêm os textos
  urlOrigem: string | null
  notaCorteSisu: number | null
  notaCorteSisuTurno: string | null
  notaCorteSisuAno: number | null
  coletadaEm: string
}

export interface CursosPorArea {
  cursos: Curso[]
  total: number
}