import { router } from 'expo-router'
import { Equal, Triangle } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'
import { BarraProgresso } from '@/components/ui/BarraProgresso/BarraProgresso'
import { Botao } from '@/components/ui/Botao/Botao'
import { Texto } from '@/components/ui/Texto/Texto'
import { formatarInteiro } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, fontes, raios } from '@/theme/tokens'
import { formatarDias, formatarHoras } from '../../compartilhados/conteudo'
import {
  calcularMudancaPosicao,
  calcularProgresso,
  type DadosRanking,
  descreverRegiao,
  formatarPosicao,
  type MudancaPosicao,
} from '../conteudo'

const COR_TENDENCIA: Record<MudancaPosicao['tendencia'], string> = {
  subiu: cores.verde,
  caiu: cores.erro,
  manteve: cores.textoSecundario,
}

export function SuaColocacao({ dados }: { dados: DadosRanking }) {
  const { colocacao, totalParticipantes, percentil, estatisticas } = dados
  const mudanca = colocacao ? calcularMudancaPosicao(colocacao) : null
  const corMudanca = mudanca ? COR_TENDENCIA[mudanca.tendencia] : cores.textoSecundario
  const estatisticasLista = [
    { rotulo: 'SEU TEMPO', valor: formatarHoras(estatisticas.segundos) },
    { rotulo: 'SIMULADOS', valor: formatarInteiro(estatisticas.simulados) },
    { rotulo: 'OFENSIVA', valor: formatarDias(estatisticas.ofensiva) },
  ]

  return (
    <View style={estilos.card}>
      <Texto variante="rotulo" cor="secundario">
        SUA COLOCAÇÃO
      </Texto>

      {colocacao ? (
        <>
          <View style={estilos.destaque}>
            <Texto style={estilos.posicao}>{formatarPosicao(colocacao.posicao)}</Texto>
            <View style={estilos.textosDestaque}>
              {mudanca ? (
                <View style={estilos.mudanca}>
                  {mudanca.tendencia === 'manteve' ? (
                    <Equal size={12} strokeWidth={3} color={corMudanca} />
                  ) : (
                    <Triangle
                      size={10}
                      color={corMudanca}
                      fill={corMudanca}
                      style={mudanca.tendencia === 'caiu' ? estilos.paraBaixo : undefined}
                    />
                  )}
                  <Texto variante="pequenoForte" style={{ color: corMudanca }}>
                    {mudanca.texto}
                  </Texto>
                </View>
              ) : null}
              <Texto variante="pequeno" cor="secundario">
                de {formatarInteiro(totalParticipantes)} {totalParticipantes === 1 ? 'participante' : 'participantes'}
              </Texto>
            </View>
          </View>

          <BarraProgresso progresso={calcularProgresso(colocacao, totalParticipantes) / 100} corTrilho={cores.superficie} altura={8} />

          {/* Na metade de baixo a frase "entre os 80% que mais estudam" não ajuda */}
          {percentil && percentil.percentual <= 50 ? (
            <Texto variante="pequeno" cor="secundario">
              Você está entre os <Texto variante="pequenoForte">{percentil.percentual}% que mais estudam</Texto>{' '}
              {descreverRegiao(percentil.regiao)}.
            </Texto>
          ) : null}
        </>
      ) : (
        <View style={estilos.semColocacao}>
          <Texto variante="pequeno" cor="secundario">
            Você ainda não tem tempo em simulados concluídos neste período.
          </Texto>
          <Botao tamanho="pequeno" onPress={() => router.push(ROTAS.simuladosConfiguracao)}>
            Fazer um simulado
          </Botao>
        </View>
      )}

      <View style={estilos.estatisticas}>
        {estatisticasLista.map((item) => (
          <View key={item.rotulo} style={estilos.estatistica}>
            <Texto variante="rotulo" cor="secundario">
              {item.rotulo}
            </Texto>
            <Texto variante="subtitulo">{item.valor}</Texto>
          </View>
        ))}
      </View>
    </View>
  )
}

const estilos = StyleSheet.create({
  card: {
    gap: espacos.md,
    padding: espacos.md,
    borderRadius: raios.lg,
    borderWidth: 1,
    borderColor: cores.acertoBorda,
    backgroundColor: cores.verdeSuave,
  },
  destaque: { flexDirection: 'row', alignItems: 'flex-end', gap: espacos.md },
  posicao: { fontFamily: fontes.sansNegrito, fontSize: 48, lineHeight: 54, color: cores.verde },
  textosDestaque: { flex: 1, gap: 2, paddingBottom: espacos.sm },
  mudanca: { flexDirection: 'row', alignItems: 'center', gap: espacos.xs },
  paraBaixo: { transform: [{ rotate: '180deg' }] },
  semColocacao: { gap: espacos.sm },
  estatisticas: {
    flexDirection: 'row',
    gap: espacos.lg,
    paddingTop: espacos.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: cores.verdeMedio,
  },
  estatistica: { gap: 2 },
})
