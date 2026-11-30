import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { BarraProgresso } from '@/components/ui/BarraProgresso/BarraProgresso'
import { Card } from '@/components/ui/Card/Card'
import { Texto } from '@/components/ui/Texto/Texto'
import { cores, espacos } from '@/theme/tokens'

export type ItemComparacao = {
  id: string
  rotulo: string
  valor: number | null
  valorTexto: string
}

type ComparacaoRapidaProps = {
  itens: ItemComparacao[]
  mensagemVazia: string
  rodape?: ReactNode
  coresAlternadas?: boolean
}

const CORES_ALTERNADAS = [cores.verde, cores.azulPrimario, cores.verdeMedio]

// Barras proporcionais ao maior valor entre os itens marcados
export function ComparacaoRapida({ itens, mensagemVazia, rodape, coresAlternadas = false }: ComparacaoRapidaProps) {
  const maiorValor = Math.max(...itens.map((item) => item.valor ?? 0), 1)

  return (
    <Card fundo="creme" style={estilos.painel}>
      <View style={estilos.cabecalho}>
        <Texto variante="subtitulo">Comparação rápida</Texto>
        {itens.length > 0 ? (
          <Texto variante="pequenoForte" cor="destaque">
            {itens.length} {itens.length === 1 ? 'marcado' : 'marcados'}
          </Texto>
        ) : null}
      </View>

      {itens.length === 0 ? (
        <Texto variante="pequeno" cor="secundario">
          {mensagemVazia}
        </Texto>
      ) : (
        itens.map((item, indice) => (
          <View key={item.id} style={estilos.item}>
            <View style={estilos.linha}>
              <Texto variante="corpo" numberOfLines={1} style={estilos.rotulo}>
                {item.rotulo}
              </Texto>
              <Texto variante={item.valor === null ? 'pequeno' : 'corpoForte'} cor={item.valor === null ? 'secundario' : 'padrao'}>
                {item.valorTexto}
              </Texto>
            </View>
            {item.valor !== null ? (
              <BarraProgresso
                progresso={item.valor / maiorValor}
                cor={coresAlternadas ? CORES_ALTERNADAS[indice % CORES_ALTERNADAS.length] : cores.verde}
                corTrilho={cores.borda}
              />
            ) : null}
          </View>
        ))
      )}

      {rodape ? (
        <View style={estilos.rodape}>
          <View style={estilos.ponto} />
          <Texto variante="pequeno" cor="secundario" style={estilos.rotulo}>
            {rodape}
          </Texto>
        </View>
      ) : null}
    </Card>
  )
}

const estilos = StyleSheet.create({
  painel: { gap: espacos.md - 4 },
  cabecalho: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  item: { gap: espacos.xs + 2 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  rotulo: { flex: 1 },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: cores.borda,
    paddingTop: espacos.md - 4,
  },
  ponto: { width: 6, height: 6, borderRadius: 3, backgroundColor: cores.amarelo },
})
