import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Carregando } from '../Carregando/Carregando'
import { EstadoErro } from '../EstadoErro/EstadoErro'

type Consulta = UseQueryResult<unknown, Error>

// [UseQueryResult<Plano[]>, UseQueryResult<Assinatura | null>] → [Plano[], Assinatura | null]
type DadosDas<T extends readonly Consulta[]> = {
  [K in keyof T]: T[K] extends UseQueryResult<infer Dados, Error> ? Dados : never
}

type EstadoConsultaProps<T extends readonly Consulta[]> = {
  consultas: T
  // Só é chamado quando todas as consultas têm dados
  children: (dados: DadosDas<T>) => ReactNode
  mensagemCarregando?: string
  // Substitui o Carregando padrão (ex.: um esqueleto no formato do conteúdo)
  carregando?: ReactNode
  tituloErro?: string
  descricaoErro?: string
  compacto?: boolean
}

/**
 * Mostra carregando, erro (com "Tentar de novo") ou o conteúdo de uma ou mais
 * consultas do React Query. Mesmo componente do web:
 *
 *   <EstadoConsulta consultas={[usePlanos(), useAssinaturaAtual()]}>
 *     {([planos, assinatura]) => <Lista planos={planos} assinatura={assinatura} />}
 *   </EstadoConsulta>
 */
export function EstadoConsulta<const T extends readonly Consulta[]>({
  consultas,
  children,
  mensagemCarregando,
  carregando,
  tituloErro,
  descricaoErro,
  compacto = false,
}: EstadoConsultaProps<T>) {
  // Erro numa atualização em segundo plano não esconde dados que já estão na tela
  const comErro = consultas.filter((consulta) => consulta.isError && consulta.data === undefined)

  if (comErro.length > 0) {
    return (
      <EstadoErro
        titulo={tituloErro}
        descricao={descricaoErro ?? comErro[0].error?.message}
        onTentarDeNovo={() => comErro.forEach((consulta) => void consulta.refetch())}
        tentando={comErro.some((consulta) => consulta.isFetching)}
        compacto={compacto}
      />
    )
  }

  if (consultas.some((consulta) => consulta.isPending)) {
    return carregando ?? <Carregando mensagem={mensagemCarregando} compacto={compacto} atraso={!compacto} />
  }

  return children(consultas.map((consulta) => consulta.data) as DadosDas<T>)
}
