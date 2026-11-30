import { StyleSheet, View } from 'react-native'
import { BarChart } from 'react-native-gifted-charts'
import { Texto } from '@/components/ui/Texto/Texto'
import { cores, escalaVerde, fontes } from '@/theme/tokens'
import { AreaGrafico } from '../../compartilhados/AreaGrafico'
import { Painel } from '../../compartilhados/Painel'
import { formatarHoras } from '../../compartilhados/conteudo'
import type { HorasSemana } from '../conteudo'

const ALTURA = 110
const ESPACO = 10

// A semana com mais horas fica no verde mais forte; as outras clareiam na proporção
function corDaSemana(segundos: number, maior: number) {
  if (segundos <= 0 || maior <= 0) return cores.placeholder
  return escalaVerde[Math.ceil((segundos / maior) * 4)] ?? cores.verde
}

export function HorasPorSemana({ semanas }: { semanas: HorasSemana[] }) {
  const maior = Math.max(...semanas.map((semana) => semana.segundos), 0)
  const leitura = semanas.map((semana) => `${semana.rotulo}: ${formatarHoras(semana.segundos)}`).join(', ')

  return (
    <Painel titulo="Horas por semana" subtitulo={`Últimas ${semanas.length} semanas`}>
      <View accessible accessibilityRole="image" accessibilityLabel={leitura}>
        <AreaGrafico altura={ALTURA + 44}>
          {(largura) => (
            <BarChart
              data={semanas.map((semana) => ({
                // Barra mínima para a semana sem estudo continuar visível
                value: maior > 0 ? Math.max(semana.segundos / maior, 0.04) : 0.04,
                frontColor: corDaSemana(semana.segundos, maior),
                label: semana.rotulo,
                topLabelComponent: () => <Texto style={estilos.valor}>{formatarHoras(semana.segundos)}</Texto>,
              }))}
              width={largura}
              height={ALTURA}
              maxValue={1}
              barWidth={Math.max(16, (largura - ESPACO * (semanas.length + 1)) / Math.max(semanas.length, 1))}
              spacing={ESPACO}
              initialSpacing={ESPACO}
              barBorderTopLeftRadius={6}
              barBorderTopRightRadius={6}
              xAxisLabelTextStyle={estilos.eixo}
              hideRules
              hideYAxisText
              yAxisLabelWidth={0}
              yAxisThickness={0}
              xAxisThickness={0}
              disableScroll
              isAnimated
            />
          )}
        </AreaGrafico>
      </View>
    </Painel>
  )
}

const estilos = StyleSheet.create({
  eixo: { fontFamily: fontes.sans, fontSize: 11, color: cores.textoSecundario },
  valor: {
    fontFamily: fontes.sansSemi,
    fontSize: 11,
    color: cores.texto,
    marginBottom: 4,
  },
})
