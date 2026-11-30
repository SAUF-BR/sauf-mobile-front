import { memo } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type { QuestaoRevisao } from '@/features/simulados'
import { cores, espacos } from '@/theme/tokens'

const DESCRICAO = {
  acerto: 'acertou',
  erro: 'errou',
  em_branco: 'sem resposta',
} as const

type BarraQuestoesProps = {
  questoes: QuestaoRevisao[]
  ordemAtiva: number | null
  onIrPara: (ordem: number) => void
}

// Um traço por questão: verde acertou, vermelho errou, amarelo deixada em branco, cinza sem resposta
export const BarraQuestoes = memo(function BarraQuestoes({ questoes, ordemAtiva, onIrPara }: BarraQuestoesProps) {
  return (
    <View style={estilos.linha}>
      {questoes.map((questao) => {
        const descricao = questao.deixadaEmBranco ? 'deixada em branco' : DESCRICAO[questao.resultado]
        return (
          <Pressable
            key={questao.ordem}
            onPress={() => onIrPara(questao.ordem)}
            hitSlop={{ top: 10, bottom: 10 }}
            accessibilityRole="button"
            accessibilityLabel={`Ir para a questão ${questao.ordem}, ${descricao}`}
            accessibilityState={{ selected: ordemAtiva === questao.ordem }}
            style={[
              estilos.traco,
              estilos[questao.resultado],
              questao.deixadaEmBranco && estilos.escolhida,
              ordemAtiva === questao.ordem && estilos.ativa,
            ]}
          />
        )
      })}
    </View>
  )
})

const estilos = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espacos.xs,
    paddingHorizontal: espacos.md,
  },
  traco: { width: 18, height: 6, borderRadius: 3 },
  acerto: { backgroundColor: cores.verde },
  erro: { backgroundColor: cores.erro },
  em_branco: { backgroundColor: cores.placeholderListra },
  escolhida: { backgroundColor: cores.amarelo },
  ativa: { transform: [{ scaleY: 1.8 }], opacity: 0.85 },
})
