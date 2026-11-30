import { StyleSheet, View } from 'react-native'
import { PieChart } from 'react-native-gifted-charts'
import { Texto } from '@/components/ui/Texto/Texto'
import type { ResultadosQuestoes } from '@/features/simulados'
import { cores, espacos, fontes, raios } from '@/theme/tokens'
import { Painel } from '../../compartilhados/Painel'

type AcertosErrosProps = {
  atual: ResultadosQuestoes
  anterior: ResultadosQuestoes
}

const LINHAS: {
  chave: keyof ResultadosQuestoes
  rotulo: string
  cor: string
}[] = [
  { chave: 'acertos', rotulo: 'Acertos', cor: cores.verde },
  { chave: 'erros', rotulo: 'Erros', cor: cores.amarelo },
  { chave: 'emBranco', rotulo: 'Em branco', cor: cores.placeholderListra },
]

export function AcertosErrosCard({ atual, anterior }: AcertosErrosProps) {
  const total = atual.acertos + atual.erros + atual.emBranco
  const porcentagem = total === 0 ? 0 : Math.round((atual.acertos * 100) / total)

  return (
    <Painel titulo="Acertos e erros" subtitulo={`Total de ${total} ${total === 1 ? 'questão' : 'questões'} nos simulados concluídos`}>
      <View style={estilos.grafico}>
        <View accessible accessibilityLabel={`${porcentagem}% de acertos`}>
          <PieChart
            data={
              total > 0
                ? LINHAS.map((linha) => ({
                    value: atual[linha.chave],
                    color: linha.cor,
                  }))
                : [{ value: 1, color: cores.placeholder }]
            }
            donut
            radius={48}
            innerRadius={36}
            centerLabelComponent={() => (
              <View style={estilos.centro}>
                <Texto style={estilos.porcentagem}>{porcentagem}%</Texto>
                <Texto style={estilos.rotuloCentro}>ACERTOS</Texto>
              </View>
            )}
          />
        </View>

        <View style={estilos.legenda}>
          {LINHAS.map((linha) => (
            <View key={linha.chave} style={estilos.linha}>
              <View style={[estilos.ponto, { backgroundColor: linha.cor }]} />
              <Texto variante="pequeno" style={estilos.rotulo}>
                {linha.rotulo}
              </Texto>
              <Texto variante="pequenoForte">{atual[linha.chave]}</Texto>
            </View>
          ))}
        </View>
      </View>

      <View style={estilos.comparativo}>
        <Texto variante="rotulo" cor="secundario">
          COMPARADO AO PERÍODO ANTERIOR
        </Texto>
        {LINHAS.map((linha) => (
          <View
            key={linha.chave}
            style={estilos.linha}
            accessible
            accessibilityLabel={`${linha.rotulo}: de ${anterior[linha.chave]} para ${atual[linha.chave]}`}
          >
            <Texto variante="pequeno" cor="secundario" style={estilos.rotulo}>
              {linha.rotulo}
            </Texto>
            <Texto variante="pequeno" cor="secundario">
              {anterior[linha.chave]} →{' '}
            </Texto>
            <Texto variante="pequenoForte">{atual[linha.chave]}</Texto>
          </View>
        ))}
      </View>
    </Painel>
  )
}

const estilos = StyleSheet.create({
  grafico: { flexDirection: 'row', alignItems: 'center', gap: espacos.lg },
  centro: { alignItems: 'center' },
  porcentagem: {
    fontFamily: fontes.sansNegrito,
    fontSize: 18,
    color: cores.azulPrimario,
  },
  rotuloCentro: {
    fontFamily: fontes.sansSemi,
    fontSize: 8,
    letterSpacing: 0.5,
    color: cores.textoSecundario,
  },
  legenda: { flex: 1, gap: espacos.sm },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  ponto: { width: 10, height: 10, borderRadius: 3 },
  rotulo: { flex: 1 },
  comparativo: {
    gap: espacos.sm,
    padding: espacos.md - 4,
    borderRadius: raios.md,
    backgroundColor: cores.creme,
  },
})
