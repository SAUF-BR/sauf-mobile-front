
import { apiClient } from '../../lib/api/client'
import { endpoints } from '../../lib/api/endpoints'
import type { Curso, CursosPorArea, OfertaCurso } from './types'

export interface CursoApi {
  id: string
  nome: string
  area: {
    id: string
    nome: string
  } | null
  imagemUrl: string | null
  totalUniversidades: number
  modalidades: string[]
  graus: string[]
  duracaoSemestresMin: number | null
  duracaoSemestresMax: number | null
  notaCorteSisuMedia: number | null
  notaCorteSisuAno: number | null
}

export interface Pagina<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

// Ordenações aceitas por GET /cursos?ordem= (D-113 da API); sem ordem, a API usa relevância
export type OrdemCursos =
  | 'relevancia'
  | 'nome'
  | 'nome-desc'
  | 'nota-corte-desc'
  | 'nota-corte-asc'
  | 'duracao'

export const Ordem_padrao_cursos: OrdemCursos = 'relevancia'

export interface FiltrosCursosParams {
  busca?: string
  ordem?: OrdemCursos
  // Id da universidade (D-115 da API): só cursos com oferta nela, com os números dela
  universidade?: string
  area?: string
  modalidade?: string
  grau?: string
  duracaoSemestres?: number
  notaCorteMax?: number
  uf?: string
  cidade?: string
}

// Tira os filtros vazios: a mesma busca gera a mesma chave de cache e a URL fica limpa
export function limparFiltrosCursos(filtros: FiltrosCursosParams): FiltrosCursosParams {
  const limpos: FiltrosCursosParams = {}
  const busca = filtros.busca?.trim()

  if (busca) limpos.busca = busca
  if (filtros.area) limpos.area = filtros.area
  if (filtros.modalidade) limpos.modalidade = filtros.modalidade
  if (filtros.grau) limpos.grau = filtros.grau
  if (filtros.duracaoSemestres) limpos.duracaoSemestres = filtros.duracaoSemestres
  if (filtros.notaCorteMax) limpos.notaCorteMax = filtros.notaCorteMax
  if (filtros.uf) limpos.uf = filtros.uf
  if (filtros.cidade) limpos.cidade = filtros.cidade
  if (filtros.ordem && filtros.ordem !== Ordem_padrao_cursos) limpos.ordem = filtros.ordem
  if (filtros.universidade) limpos.universidade = filtros.universidade

  return limpos
}

export async function getCursosListagem(
  page: number = 0,
  filtros: FiltrosCursosParams = {},
): Promise<Pagina<Curso>> {
  const { data } = await apiClient.get<Pagina<CursoApi>>(
    endpoints.cursos.list,
    {
      params: {
        page,
        size: 12,
        ...filtros,
      },
    },
  )

  return { ...data, content: data.content.map(paraCurso) }
}

export async function getCurso(id: string): Promise<Curso> {
  const { data } = await apiClient.get<CursoApi>(endpoints.cursos.detalhe(id))
  return paraCurso(data)
}

function paraCurso(item: CursoApi): Curso {
  return {
    id: item.id,
    nome: item.nome,
    area: item.area?.nome ?? 'Não informada',
    graus: item.graus as Curso['graus'],
    modalidades: item.modalidades as Curso['modalidades'],
    duracaoSemestresMin: item.duracaoSemestresMin,
    duracaoSemestresMax: item.duracaoSemestresMax,
    imagemUrl: item.imagemUrl,
    notaCorteSisu: item.notaCorteSisuMedia,
    totalUniversidades: item.totalUniversidades,
  }
}

// Um curso tem no máximo uma dúzia de ofertas; 50 é o limite de página da API
const Limite_ofertas = 50

export async function getOfertasCurso(cursoId: string): Promise<Pagina<OfertaCurso>> {
  const { data } = await apiClient.get<Pagina<OfertaCurso>>(endpoints.cursos.ofertas(cursoId), {
    params: { page: 0, size: Limite_ofertas },
  })
  return data
}

// Mantemos as outras funções existentes até integrarmos suas respectivas telas.
export const Total_cursos_destaque = 3

// Os cursos oferecidos em mais universidades (D-111 da API); não é personalizado
export async function getCursosRecomendados(): Promise<Curso[]> {
  const { data } = await apiClient.get<CursoApi[]>(endpoints.cursos.destaques, {
    params: { limite: Total_cursos_destaque },
  })

  return data.map(paraCurso)
}

export async function getTotalCursos(): Promise<number> {
  const { data } = await apiClient.get<Pagina<CursoApi>>(
    endpoints.cursos.list,
    { params: { page: 0, size: 1 } },
  )

  return data.totalElements
}

export async function getCursosPorArea(area: string): Promise<CursosPorArea> {
  const { data } = await apiClient.get<Pagina<CursoApi>>(
    endpoints.cursos.list,
    { params: { area, page: 0, size: 3 } },
  )

  return {
    cursos: [],
    total: data.totalElements,
  }
}

export interface AreaApi {
  id: string
  codigoCine: string
  nome: string
  totalCursos: number
}

export async function getAreas(): Promise<AreaApi[]> {
  const { data } = await apiClient.get<AreaApi[]>('/areas')
  return data
}