import { StyleSheet, View } from 'react-native'
import { BarChart } from 'react-native-gifted-charts'
import { Texto } from '@/components/ui/Texto/Texto'
import type { BlocoConstancia, DadosAcompanhamento, Periodo } from '@/features/simulados'
import { cores, escalaVerde, espacos, fontes } from '@/theme/tokens'
import { AreaGrafico } from '../../compartilhados/AreaGrafico'
import { Painel } from '../../compartilhados/Painel'
import { formatarDias } from '../../compartilhados/conteudo'
import { rotuloBloco, Subtitulo_constancia } from '../conteudo'

const ALTURA = 80

// Quanto mais dias ativos no bloco, mais escura a barra
function corDoBloco({ dias, diasAtivos }: BlocoConstancia) {
  const proporcao = dias === 0 ? 0 : diasAtivos / dias
  if (proporcao === 0) return cores.placeholder
  if (proporcao < 0.4) return escalaVerde[1]
  if (proporcao < 0.7) return escalaVerde[3]
  return cores.verde
}

type ConstanciaCardProps = {
  constancia: DadosAcompanhamento['constancia']
  periodo: Periodo
}

export function ConstanciaCard({ constancia, periodo }: ConstanciaCardProps) {
  const blocos = constancia.semanas

  return (
    <Painel titulo="Constância de estudo" subtitulo={Subtitulo_constancia[periodo]}>
      <AreaGrafico altura={ALTURA + 24}>
        {(largura) => {
          const espaco = blocos.length > 8 ? 4 : 10
          const larguraBarra = Math.max(8, (largura - espaco * (blocos.length + 1)) / Math.max(blocos.length, 1))
          // Barra vazia ainda aparece, para mostrar o bloco sem estudo
          const dados = blocos.map((bloco, indice) => ({
            value: Math.max(bloco.diasAtivos / Math.max(bloco.dias, 1), 0.06),
            frontColor: corDoBloco(bloco),
            label: rotuloBloco(bloco, indice, periodo),
          }))

          return (
            <BarChart
              data={dados}
              width={largura}
              height={ALTURA}
              maxValue={1}
              barWidth={larguraBarra}
              spacing={espaco}
              initialSpacing={espaco}
              barBorderRadius={4}
              xAxisLabelTextStyle={estilos.eixo}
              hideRules
              hideYAxisText
              yAxisLabelWidth={0}
              yAxisThickness={0}
              xAxisThickness={0}
              disableScroll
              isAnimated
            />
          )
        }}
      </AreaGrafico>

      <View style={estilos.rodape}>
        <Texto variante="numero" cor="destaque">
          {constancia.diasAtivos}
        </Texto>
        <Texto variante="pequeno" cor="secundario" style={estilos.textoRodape}>
          de {formatarDias(constancia.diasNaJanela)} com estudo
          {constancia.ofensiva > 0 ? ` · ofensiva de ${formatarDias(constancia.ofensiva)}` : ''}
        </Texto>
      </View>
    </Painel>
  )
}

const estilos = StyleSheet.create({
  eixo: { fontFamily: fontes.sans, fontSize: 10, color: cores.textoSecundario },
  rodape: { flexDirection: 'row', alignItems: 'baseline', gap: espacos.sm },
  textoRodape: { flex: 1 },
})
