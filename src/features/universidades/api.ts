import { apiClient } from '../../lib/api/client'
import { endpoints } from '../../lib/api/endpoints'
import type { Paginado } from '../../types'
import type {
  ContagensUniversidades,
  FiltrosUniversidadesApi,
  Universidade,
  UniversidadeDetalhe,
  UniversidadeListagemApi,
} from './types'

export const Tamanho_pagina_universidades = 12

export const Total_universidades_destaque = 4

// A base tem só as universidades acompanhadas pelo SAUF, então as primeiras da listagem
// (ordem por nome) servem de destaque; totalElements alimenta o "Ver as N"
export async function getUniversidadesEmDestaque(): Promise<Paginado<Universidade>> {
  const { data } = await apiClient.get<Paginado<UniversidadeListagemApi>>(endpoints.universidades.list, {
    params: { page: 0, size: Total_universidades_destaque },
  })
  return data
}

// Tira os campos vazios. Assim, filtros equivalentes viram a mesma chave de cache
export function limparFiltros(filtros: FiltrosUniversidadesApi): FiltrosUniversidadesApi {
  const limpos: FiltrosUniversidadesApi = {}
  const busca = filtros.busca?.trim()

  if (busca) limpos.busca = busca
  if (filtros.uf) limpos.uf = filtros.uf
  if (filtros.cidade) limpos.cidade = filtros.cidade
  if (filtros.tipos?.length) limpos.tipos = filtros.tipos
  if (filtros.modalidades?.length) limpos.modalidades = filtros.modalidades
  if (filtros.notaMec) limpos.notaMec = filtros.notaMec

  return limpos
}
function paramsDosFiltros(filtros: FiltrosUniversidadesApi) {
  const { tipos, modalidades, ...demais } = limparFiltros(filtros)

  return {
    ...demais,
    ...(tipos && { tipo: tipos.join(',') }),
    ...(modalidades && { modalidade: modalidades.join(',') }),
  }
}

export async function getUniversidades(
  filtros: FiltrosUniversidadesApi,
  pagina = 0,
): Promise<Paginado<UniversidadeListagemApi>> {
  const { data } = await apiClient.get<Paginado<UniversidadeListagemApi>>(
    endpoints.universidades.list,
    { params: { ...paramsDosFiltros(filtros), page: pagina, size: Tamanho_pagina_universidades } },
  )
  return data
}

// Todas as universidades acompanhadas, por nome (filtro de universidade da tela de cursos).
// São poucas (5 hoje); 50 é o máximo por página da API, folga de sobra para o seletor.
const Limite_todas_universidades = 50

export async function getTodasUniversidades(): Promise<Universidade[]> {
  const { data } = await apiClient.get<Paginado<UniversidadeListagemApi>>(endpoints.universidades.list, {
    params: { page: 0, size: Limite_todas_universidades, sort: 'nome,asc' },
  })
  return data.content
}

export async function getContagensUniversidades(
  filtros: FiltrosUniversidadesApi,
): Promise<ContagensUniversidades> {
  const { data } = await apiClient.get<ContagensUniversidades>(endpoints.universidades.contagens, {
    params: paramsDosFiltros(filtros),
  })
  return data
}

export async function getCidadesComUniversidade(uf: string): Promise<string[]> {
  const { data } = await apiClient.get<string[]>(endpoints.universidades.cidades, {
    params: { uf },
  })
  return data
}

export async function getUniversidadeDetalhe(id: string): Promise<UniversidadeDetalhe> {
  const { data } = await apiClient.get<UniversidadeDetalhe>(endpoints.universidades.detalhe(id))
  return data
}