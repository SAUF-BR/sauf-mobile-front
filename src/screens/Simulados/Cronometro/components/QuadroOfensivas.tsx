import { type ComponentRef, type ReactNode, useRef } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { Texto } from '@/components/ui/Texto/Texto'
import { cores, escalaVerde, espacos, fontes } from '@/theme/tokens'
import { Painel } from '../../compartilhados/Painel'
import { type DiaEstudo, formatarDias } from '../../compartilhados/conteudo'
import { montarSemanas, type NivelDia, nivelDoDia, resumirQuadro } from '../conteudo'

const ROTULOS_LINHAS = ['seg', '', 'qua', '', 'sex', '', 'dom']
const NIVEIS: NivelDia[] = [0, 1, 2, 3, 4]
const COR_NIVEL: Record<NivelDia, string> = {
  0: cores.placeholder,
  1: escalaVerde[0],
  2: escalaVerde[2],
  3: escalaVerde[3],
  4: escalaVerde[4],
}
const CELULA = 13
const ESPACO = 3

function Celula({ nivel }: { nivel: NivelDia }) {
  return <View style={[estilos.celula, { backgroundColor: COR_NIVEL[nivel] }]} />
}

function Destaque({ cor, children }: { cor: string; children: ReactNode }) {
  return (
    <View style={estilos.destaque}>
      <View style={[estilos.ponto, { backgroundColor: cor }]} />
      <Texto variante="pequeno" cor="secundario" style={estilos.textoDestaque}>
        {children}
      </Texto>
    </View>
  )
}

export function QuadroOfensivas({ dias }: { dias: DiaEstudo[] }) {
  const semanas = montarSemanas(dias)
  const resumo = resumirQuadro(dias)
  const rolagem = useRef<ComponentRef<typeof ScrollView>>(null)

  return (
    <Painel titulo="Quadro de ofensivas" subtitulo="Cada quadrado é um dia. A cor fica mais forte conforme o tempo estudado.">
      <View style={estilos.legenda} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Texto variante="pequeno" cor="secundario">
          menos
        </Texto>
        {NIVEIS.map((nivel) => (
          <Celula key={nivel} nivel={nivel} />
        ))}
        <Texto variante="pequeno" cor="secundario">
          mais
        </Texto>
      </View>

      <View
        style={estilos.quadro}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`Quadro de dias estudados nos últimos 12 meses: ${formatarDias(resumo.diasComEstudo)} com estudo.`}
      >
        <View style={estilos.colunaRotulos}>
          {ROTULOS_LINHAS.map((rotulo, linha) => (
            <Texto key={linha} style={estilos.rotuloLinha}>
              {rotulo}
            </Texto>
          ))}
        </View>

        {/* Começa no fim (semanas mais recentes); arrastar para a esquerda mostra o passado */}
        <ScrollView
          ref={rolagem}
          horizontal
          showsHorizontalScrollIndicator={false}
          onContentSizeChange={() => rolagem.current?.scrollToEnd({ animated: false })}
        >
          <View>
            <View style={estilos.colunas}>
              {semanas.map((semana, coluna) => (
                <View key={coluna} style={estilos.coluna}>
                  {semana.dias.map((dia, linha) =>
                    dia ? <Celula key={linha} nivel={nivelDoDia(dia.segundos)} /> : <View key={linha} style={estilos.celula} />,
                  )}
                </View>
              ))}
            </View>
            <View style={estilos.colunas}>
              {semanas.map((semana, coluna) => (
                <View key={coluna} style={estilos.colunaMes}>
                  {semana.rotuloMes ? (
                    <Texto numberOfLines={1} style={estilos.rotuloMes}>
                      {semana.rotuloMes}
                    </Texto>
                  ) : null}
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>

      <View style={estilos.destaques}>
        <Destaque cor={cores.verde}>
          <Texto variante="pequenoForte">{formatarDias(resumo.diasComEstudo)}</Texto> com estudo nos últimos 12 meses
        </Destaque>
        {resumo.melhorSequencia ? (
          <Destaque cor={cores.amarelo}>
            Melhor sequência: <Texto variante="pequenoForte">{formatarDias(resumo.melhorSequencia.dias)}</Texto> em{' '}
            {resumo.melhorSequencia.mes}
          </Destaque>
        ) : null}
        {resumo.diaMaisProdutivo ? (
          <Destaque cor={cores.verdeMedio}>
            Dia mais produtivo: <Texto variante="pequenoForte">{resumo.diaMaisProdutivo}</Texto>
          </Destaque>
        ) : null}
      </View>
    </Painel>
  )
}

const estilos = StyleSheet.create({
  legenda: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: ESPACO + 1,
  },
  celula: { width: CELULA, height: CELULA, borderRadius: 3 },
  quadro: { flexDirection: 'row', gap: espacos.xs },
  colunaRotulos: { gap: ESPACO },
  rotuloLinha: {
    height: CELULA,
    fontFamily: fontes.sans,
    fontSize: 9,
    lineHeight: CELULA,
    color: cores.textoSecundario,
  },
  colunas: { flexDirection: 'row', gap: ESPACO },
  coluna: { gap: ESPACO },
  colunaMes: { width: CELULA, overflow: 'visible' },
  rotuloMes: {
    width: 32,
    marginTop: espacos.xs,
    fontFamily: fontes.sans,
    fontSize: 10,
    color: cores.textoSecundario,
  },
  destaques: {
    gap: espacos.sm,
    paddingTop: espacos.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: cores.borda,
  },
  destaque: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  ponto: { width: 8, height: 8, borderRadius: 4 },
  textoDestaque: { flex: 1 },
})
