import { StyleSheet, View } from 'react-native'
import { BarChart } from 'react-native-gifted-charts'
import { Texto } from '@/components/ui/Texto/Texto'
import type { PontoEvolucao } from '@/features/simulados'
import { cores, escalaVerde, espacos, fontes } from '@/theme/tokens'
import { AreaGrafico } from '../../compartilhados/AreaGrafico'
import { Painel } from '../../compartilhados/Painel'
import { comentarioEvolucao, rotuloDataHora } from '../conteudo'

const ALTURA = 170
const LARGURA_EIXO = 34
// Acima disso os rótulos se encostam: ficam só alguns (o primeiro, o último e espaçados)
const MAXIMO_ROTULOS = 6

type EvolucaoAproveitamentoProps = {
  simulados: PontoEvolucao[]
  mediaPlataforma: number | null
}

export function EvolucaoAproveitamento({ simulados, mediaPlataforma }: EvolucaoAproveitamentoProps) {
  const comentario = comentarioEvolucao(simulados, mediaPlataforma)
  const ultimo = simulados.length - 1
  const passoRotulo = Math.ceil(simulados.length / MAXIMO_ROTULOS)
  const mostrarRotulo = (indice: number) => indice === ultimo || indice % passoRotulo === 0

  return (
    <Painel titulo="Evolução do aproveitamento" subtitulo="Percentual de acertos por simulado, do mais antigo ao mais recente">
      {simulados.length === 0 ? (
        <Texto variante="pequeno" cor="secundario">
          Nenhum simulado concluído no período.
        </Texto>
      ) : (
        <AreaGrafico altura={ALTURA + 40}>
          {(largura) => {
            const util = largura - LARGURA_EIXO - espacos.sm
            const espaco = simulados.length > 10 ? 4 : 10
            const larguraBarra = Math.min(42, Math.max(6, util / simulados.length - espaco))
            const dados = simulados.map((ponto, indice) => ({
              value: ponto.aproveitamento,
              frontColor: indice === ultimo ? cores.verde : escalaVerde[1],
              label: mostrarRotulo(indice) ? rotuloDataHora(ponto.finalizadoEm) : '',
              topLabelComponent: mostrarRotulo(indice)
                ? () => <Texto style={estilos.valor}>{Math.round(ponto.aproveitamento)}%</Texto>
                : undefined,
            }))

            return (
              <BarChart
                data={dados}
                width={util}
                height={ALTURA}
                maxValue={100}
                noOfSections={4}
                barWidth={larguraBarra}
                spacing={espaco}
                initialSpacing={espaco}
                barBorderTopLeftRadius={4}
                barBorderTopRightRadius={4}
                yAxisLabelWidth={LARGURA_EIXO}
                yAxisLabelSuffix="%"
                yAxisTextStyle={estilos.eixo}
                xAxisLabelTextStyle={estilos.eixo}
                yAxisThickness={0}
                xAxisColor={cores.borda}
                rulesColor={cores.placeholder}
                showReferenceLine1={mediaPlataforma !== null}
                referenceLine1Position={mediaPlataforma ?? 0}
                referenceLine1Config={{
                  color: cores.amarelo,
                  dashWidth: 4,
                  dashGap: 4,
                  thickness: 1.5,
                }}
                disableScroll
                isAnimated
              />
            )
          }}
        </AreaGrafico>
      )}

      <View style={estilos.legenda}>
        <View style={estilos.itemLegenda}>
          <View style={[estilos.ponto, { backgroundColor: cores.verde }]} />
          <Texto variante="pequeno" cor="secundario">
            Você
          </Texto>
        </View>
        {mediaPlataforma !== null && (
          <View style={estilos.itemLegenda}>
            <View style={estilos.linhaMedia} />
            <Texto variante="pequeno" cor="secundario">
              Média da plataforma
            </Texto>
          </View>
        )}
      </View>

      {comentario ? (
        <View style={estilos.nota}>
          <View style={estilos.marcador} />
          <Texto variante="pequeno" cor="secundario" style={estilos.textoNota}>
            {comentario}
          </Texto>
        </View>
      ) : null}
    </Painel>
  )
}

const estilos = StyleSheet.create({
  eixo: { fontFamily: fontes.sans, fontSize: 10, color: cores.textoSecundario },
  valor: {
    fontFamily: fontes.sansSemi,
    fontSize: 10,
    color: cores.texto,
    marginBottom: 2,
  },
  legenda: { flexDirection: 'row', gap: espacos.md },
  itemLegenda: { flexDirection: 'row', alignItems: 'center', gap: espacos.xs },
  ponto: { width: 10, height: 10, borderRadius: 3 },
  linhaMedia: {
    width: 16,
    borderTopWidth: 2,
    borderStyle: 'dashed',
    borderColor: cores.amarelo,
  },
  nota: {
    flexDirection: 'row',
    gap: espacos.sm,
    paddingTop: espacos.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: cores.borda,
  },
  marcador: { width: 3, borderRadius: 2, backgroundColor: cores.verde },
  textoNota: { flex: 1 },
})
