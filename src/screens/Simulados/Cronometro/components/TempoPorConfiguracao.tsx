import { StyleSheet, View } from 'react-native'
import { BarraProgresso } from '@/components/ui/BarraProgresso/BarraProgresso'
import { Tag } from '@/components/ui/Tag/Tag'
import { Texto } from '@/components/ui/Texto/Texto'
import { cores, espacos } from '@/theme/tokens'
import { Painel } from '../../compartilhados/Painel'
import { formatarHoras, formatarMinutosSegundos } from '../../compartilhados/conteudo'
import { Rotulo_tamanho, type TamanhoSimulado, type TempoConfiguracao } from '../conteudo'

const COR_TAMANHO: Record<TamanhoSimulado, string> = {
  rapida: cores.verdeMedio,
  media: cores.verde,
  longa: cores.azulPrimario,
}

export function TempoPorConfiguracao({ configuracoes }: { configuracoes: TempoConfiguracao[] }) {
  const feitas = configuracoes.filter((config) => config.simulados > 0)
  const tempoTotal = feitas.reduce((soma, config) => soma + config.totalSegundos, 0)
  const preferido = feitas.reduce<TempoConfiguracao | null>(
    (maior, config) => (!maior || config.simulados > maior.simulados ? config : maior),
    null,
  )

  return (
    <Painel titulo="Tempo por configuração" subtitulo="Duração média e total acumulado em cada tamanho de simulado">
      {feitas.length === 0 ? (
        <Texto variante="pequeno" cor="secundario">
          Você ainda não fez simulados neste período.
        </Texto>
      ) : (
        feitas.map((config) => {
          const detalhes = [
            `${formatarMinutosSegundos(config.segundosPorQuestao)} por questão`,
            config === preferido && feitas.length > 1 ? 'seu formato preferido' : null,
            config.observacao,
          ].filter(Boolean)

          return (
            <View key={config.tamanho} style={estilos.item}>
              <View style={estilos.linha}>
                <Texto variante="corpoForte">
                  {Rotulo_tamanho[config.tamanho]} · {config.questoes} questões
                </Texto>
                <Tag>{`${config.simulados} ${config.simulados === 1 ? 'simulado' : 'simulados'}`}</Tag>
              </View>
              <BarraProgresso
                progresso={tempoTotal > 0 ? config.totalSegundos / tempoTotal : 0}
                cor={COR_TAMANHO[config.tamanho]}
                corTrilho={cores.placeholder}
              />
              <View style={estilos.linhaDetalhe}>
                <Texto variante="pequeno" cor="secundario" style={estilos.detalhe}>
                  {detalhes.join(' · ')}
                </Texto>
                <Texto variante="pequenoForte">
                  média {formatarHoras(config.mediaSegundos)} · {formatarHoras(config.totalSegundos)}
                </Texto>
              </View>
            </View>
          )
        })
      )}
    </Painel>
  )
}

const estilos = StyleSheet.create({
  item: { gap: espacos.xs + 2 },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: espacos.sm,
  },
  linhaDetalhe: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: espacos.sm,
  },
  detalhe: { flex: 1 },
})
