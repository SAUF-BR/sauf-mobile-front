import type { Href } from 'expo-router'
import type { TipoDocumento } from '@/features/documentos/types'

/**
 * Caminhos das telas do app (expo-router). Use sempre estas constantes em links e
 * navegações, em vez de escrever o caminho solto no componente (mesma regra do web).
 */
export const ROTAS = {
  inicio: '/',
  login: '/login',
  esqueciSenha: '/esqueci-senha',
  cadastro: '/cadastro',
  cursos: '/cursos',
  // A busca da Home procura só cursos
  busca: (termo: string) => ({ pathname: '/cursos', params: { busca: termo } }),
  filtrosCursos: '/cursos/filtros',
  cursoDetalhe: (cursoId: string) => ({ pathname: '/curso/[cursoId]', params: { cursoId } }),
  universidades: '/universidades',
  universidadeDetalhe: (universidadeId: string) => ({
    pathname: '/universidade/[universidadeId]',
    params: { universidadeId },
  }),
  formasDeIngresso: '/formas-de-ingresso',
  mais: '/mais',
  calendario: '/mais/calendario',
  favoritos: '/mais/favoritos',
  notificacoes: '/notificacoes',
  minhaConta: '/mais/minha-conta',
  planos: '/planos',
  documento: (tipo: TipoDocumento) => ({ pathname: '/documento/[tipo]', params: { tipo } }),
  testeVocacional: '/teste-vocacional',
  testeVocacionalPerguntas: '/teste-vocacional/perguntas',
  testeVocacionalResultado: '/teste-vocacional/resultado',
  simulados: '/simulados',
  simuladosAcompanhamento: '/simulados/acompanhamento',
  simuladosCronometro: '/simulados/cronometro',
  simuladosRanking: '/simulados/ranking',
  simuladosConfiguracao: '/simulado/configuracao',
  simuladosQuestoes: (simuladoId: string) => ({
    pathname: '/simulado/[simuladoId]/questoes',
    params: { simuladoId },
  }),
  simuladosRevisao: (simuladoId: string) => ({
    pathname: '/simulado/[simuladoId]/revisao',
    params: { simuladoId },
  }),
} as const satisfies Record<string, Href | ((...args: never[]) => Href)>
