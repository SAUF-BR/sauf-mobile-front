
import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import {
  getAreas,
  getCurso,
  getCursosListagem,
  getCursosPorArea,
  getCursosRecomendados,
  getOfertasCurso,
  getTotalCursos,
  limparFiltrosCursos,
} from './api'
import type { FiltrosCursosParams } from './api'
export const cursosKeys = {
  all: ['cursos'] as const,
  listagem: () => [...cursosKeys.all, 'listagem'] as const,
  recomendados: () => [...cursosKeys.all, 'recomendados'] as const,
  total: () => [...cursosKeys.all, 'total'] as const,
  porArea: (area: string) => [...cursosKeys.all, 'area', area] as const,
}

export function useCursos(filtros: FiltrosCursosParams) {
  const limpos = limparFiltrosCursos(filtros)

  return useInfiniteQuery({
    queryKey: [...cursosKeys.listagem(), limpos],
    queryFn: ({ pageParam }) => getCursosListagem(pageParam, limpos),
    initialPageParam: 0,
    getNextPageParam: (ultima) => (ultima.page + 1 < ultima.totalPages ? ultima.page + 1 : undefined),
    placeholderData: keepPreviousData,
  })
}

export function useCursosRecomendados() {
  return useQuery({
    queryKey: cursosKeys.recomendados(),
    queryFn: getCursosRecomendados,
  })
}

export function useTotalCursos() {
  return useQuery({
    queryKey: cursosKeys.total(),
    queryFn: getTotalCursos,
  })
}

export function useCursosPorArea(area: string | undefined) {
  return useQuery({
    queryKey: cursosKeys.porArea(area ?? ''),
    queryFn: () => getCursosPorArea(area ?? ''),
    enabled: !!area,
  })
}

export function useCurso(cursoId: string | undefined) {
  return useQuery({
    queryKey: [...cursosKeys.all, 'detalhe', cursoId],
    queryFn: () => getCurso(cursoId ?? ''),
    enabled: !!cursoId,
    staleTime: 5 * 60 * 1000,
  })
}

// Universidades que ofertam o curso, com o texto e o link oficial de cada página
export function useOfertasCurso(cursoId: string | undefined) {
  return useQuery({
    queryKey: [...cursosKeys.all, 'ofertas', cursoId],
    queryFn: () => getOfertasCurso(cursoId ?? ''),
    select: (pagina) => pagina.content,
    enabled: !!cursoId,
    staleTime: 5 * 60 * 1000,
  })
}

export function useAreas() {
  return useQuery({
    queryKey: [...cursosKeys.all, 'areas'],
    queryFn: getAreas,
  })
}
