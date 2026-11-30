import type { GrauOferta, OfertaCurso } from './types'

export const ROTULO_GRAU_OFERTA: Record<GrauOferta, string> = {
  bacharelado: 'Bacharelado',
  licenciatura: 'Licenciatura',
  tecnologo: 'Tecnólogo',
  bacharelado_e_licenciatura: 'Bacharelado e licenciatura',
}

// D-39 da API: a visão geral do curso usa o texto da UEM, com a fonte ao lado.
// Sem página da UEM com texto, usa a oferta de texto mais completo (também com a fonte).
const Universidade_visao_geral = 'UEM'

export function escolherOfertaVisaoGeral(ofertas: OfertaCurso[]): OfertaCurso | null {
  const comTexto = ofertas.filter((oferta) => oferta.sobre?.trim())
  if (comTexto.length === 0) return null

  const maisCompleta = (lista: OfertaCurso[]) =>
    lista.reduce((melhor, oferta) =>
      (oferta.sobre?.length ?? 0) > (melhor.sobre?.length ?? 0) ? oferta : melhor,
    )

  const daUem = comTexto.filter((oferta) => oferta.universidade.sigla === Universidade_visao_geral)
  return maisCompleta(daUem.length > 0 ? daUem : comTexto)
}

// "Linha 1\nLinha 2\n\nParágrafo 2" → ["Linha 1\nLinha 2", "Parágrafo 2"]
export function separarParagrafos(texto: string) {
  return texto
    .split(/\n\s*\n/)
    .map((paragrafo) => paragrafo.trim())
    .filter(Boolean)
}

// Soma das vagas das ofertas que têm a informação (Censo); null quando nenhuma tem
export function somarVagas(ofertas: OfertaCurso[]) {
  const comVagas = ofertas.filter((oferta) => oferta.vagas !== null)
  if (comVagas.length === 0) return null
  return comVagas.reduce((total, oferta) => total + (oferta.vagas ?? 0), 0)
}

export function formatarLocal({ cidade, uf }: Pick<OfertaCurso, 'cidade' | 'uf'>) {
  if (cidade && uf) return `${cidade} - ${uf}`
  return cidade ?? uf ?? null
}

export function formatarDuracaoOferta({ duracaoTexto, duracaoSemestres }: OfertaCurso) {
  if (duracaoSemestres) return `${duracaoSemestres} semestres`
  return duracaoTexto?.trim() || null
}
