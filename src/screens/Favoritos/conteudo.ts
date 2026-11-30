import { ROTULO_MODALIDADE, type Modalidade } from '@/features/cursos'
import type { CursoFavoritoApi, GrauOferta, UniversidadeFavoritaApi } from '@/features/favoritos'
import { ORDEM_MODALIDADES } from '@/features/universidades'
import { formatarMoeda } from '@/lib/utils'

export type AbaFavoritos = 'cursos' | 'universidades'

export type Opcao<T extends string> = { valor: T; rotulo: string }

export type Comparador<T> = (a: T, b: T) => number

export type Metrica = { rotulo: string; valor: string }

export const Tempo_aviso_remocao_ms = 10000

export function compararComNulos<T>(a: T | null, b: T | null, comparar: Comparador<T>) {
  if (a === b) return 0
  if (a === null) return 1
  if (b === null) return -1

  return comparar(a, b)
}
// --- Cursos ---

export type CursoFavorito = CursoFavoritoApi & { nome: string; cursoId: string }

export function paraCursoFavorito(oferta: CursoFavoritoApi): CursoFavorito {
  return { ...oferta, nome: oferta.curso.nome, cursoId: oferta.curso.id }
}

export type OrdenacaoCursos = 'corte' | 'mensalidade' | 'nome'

export const Opcoes_ordenacao_cursos: Opcao<OrdenacaoCursos>[] = [
  { valor: 'corte', rotulo: 'Corte SISU' },
  { valor: 'mensalidade', rotulo: 'Menor mensalidade' },
  { valor: 'nome', rotulo: 'Nome (A–Z)' },
]

function valorMensalidade(curso: CursoFavorito) {
  return curso.gratuito ? 0 : curso.mensalidade
}

export const Ordenacao_padrao_cursos: OrdenacaoCursos = 'corte'

export const Comparadores_cursos: Record<OrdenacaoCursos, Comparador<CursoFavorito>> = {
  corte: (a, b) => compararComNulos(a.notaCorteSisu, b.notaCorteSisu, (x, y) => y - x),
  mensalidade: (a, b) =>
    compararComNulos(valorMensalidade(a), valorMensalidade(b), (x, y) => x - y),
  nome: () => 0,
}

export const Rotulo_grau: Record<GrauOferta, string> = {
  bacharelado: 'Bacharelado',
  licenciatura: 'Licenciatura',
  tecnologo: 'Tecnólogo',
  bacharelado_e_licenciatura: 'Bacharelado e licenciatura',
}

export function grausDaOferta(curso: CursoFavorito) {
  return [...new Set(curso.opcoes.map((opcao) => opcao.grau))]
}

export function formatarMensalidade(curso: CursoFavorito) {
  if (curso.gratuito) return 'Gratuito'
  if (curso.mensalidade !== null) return formatarMoeda(curso.mensalidade)

  return '—'
}

export function formatarDuracao(curso: CursoFavorito) {
  const total = curso.duracaoSemestres

  if (total !== null) return `${total} ${total === 1 ? 'semestre' : 'semestres'}`

  return curso.duracaoTexto
}
// --- Universidades ---

export type UniversidadeFavorita = UniversidadeFavoritaApi

export type OrdenacaoUniversidades = 'notaMec' | 'cursos' | 'nome'

export const Opcoes_ordenacao_universidades: Opcao<OrdenacaoUniversidades>[] = [
  { valor: 'notaMec', rotulo: 'Nota MEC' },
  { valor: 'cursos', rotulo: 'Nº de cursos' },
  { valor: 'nome', rotulo: 'Nome (A–Z)' },
]

export const Ordenacao_padrao_universidades: OrdenacaoUniversidades = 'notaMec'

export const Comparadores_universidades: Record<
  OrdenacaoUniversidades,
  Comparador<UniversidadeFavorita>
> = {
  // Sem nota MEC vai para o fim da lista
  notaMec: (a, b) => compararComNulos(a.notaMec, b.notaMec, (x, y) => y - x),
  cursos: (a, b) => b.totalCursos - a.totalCursos,
  nome: () => 0,
}

export function formatarModalidades(modalidades: Modalidade[]) {
  const rotulos = ORDEM_MODALIDADES.filter((modalidade) => modalidades.includes(modalidade)).map(
    (modalidade) =>
      modalidade === 'ead'
        ? ROTULO_MODALIDADE[modalidade]
        : ROTULO_MODALIDADE[modalidade].toLowerCase(),
  )

  if (rotulos.length <= 1) return rotulos.join('')

  return `${rotulos.slice(0, -1).join(', ')} e ${rotulos[rotulos.length - 1]}`
}

export function formatarCampi(total: number) {
  return `${total} ${total === 1 ? 'campus' : 'campi'}`
}