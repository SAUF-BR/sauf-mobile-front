import { StyleSheet, View } from 'react-native'
import { cores, espacos, fontes } from '@/theme/tokens'
import { Card } from '../Card/Card'
import { Texto } from '../Texto/Texto'

type MetricaCardProps = {
  rotulo: string
  valor: string
  // Variação em relação ao período anterior (ex.: "▲ 9 p.p.")
  variacao?: { texto: string; positiva: boolean }
  descricao?: string
  destaque?: boolean
}

/**
 * Número grande + rótulo + variação. O ARQUITETURA.md do web já apontava esse padrão
 * como candidato a componente (acompanhamento, simulados, cronômetro, ranking).
 */
export function MetricaCard({ rotulo, valor, variacao, descricao, destaque = false }: MetricaCardProps) {
  return (
    <Card fundo={destaque ? 'amarelo' : 'branco'} style={estilos.card}>
      <Texto variante="rotulo" cor={destaque ? 'amareloEscuro' : 'secundario'}>
        {rotulo}
      </Texto>
      <View style={estilos.linha}>
        <Texto variante="numero" style={destaque ? estilos.valorDestaque : undefined}>
          {valor}
        </Texto>
        {variacao ? (
          <Texto variante="pequenoForte" style={{ color: variacao.positiva ? cores.verde : cores.erro }}>
            {variacao.texto}
          </Texto>
        ) : null}
      </View>
      {descricao ? (
        <Texto variante="pequeno" cor="secundario">
          {descricao}
        </Texto>
      ) : null}
    </Card>
  )
}

const estilos = StyleSheet.create({
  card: { flex: 1, gap: espacos.xs },
  linha: { flexDirection: 'row', alignItems: 'baseline', gap: espacos.xs + 2 },
  valorDestaque: { color: cores.amareloEscuro, fontFamily: fontes.sansNegrito },
})
