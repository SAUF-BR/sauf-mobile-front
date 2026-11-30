import { memo } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Texto } from '@/components/ui/Texto/Texto'
import type { QuestaoSimulado, SituacaoQuestao } from '@/features/simulados'
import { cores, espacos, fontes, raios } from '@/theme/tokens'

const DESCRICAO: Record<SituacaoQuestao, string> = {
  pendente: 'não respondida',
  respondida: 'respondida',
  em_branco: 'em branco',
}

type GradeQuestoesProps = {
  questoes: QuestaoSimulado[]
  ordemAtual: number
  desabilitada: boolean
  onIrPara: (indice: number) => void
}

// Números das questões: verde respondida, amarela em branco, contorno na atual
export const GradeQuestoes = memo(function GradeQuestoes({ questoes, ordemAtual, desabilitada, onIrPara }: GradeQuestoesProps) {
  return (
    <View style={estilos.grade}>
      {questoes.map((questao, indice) => {
        const ativa = questao.ordem === ordemAtual
        return (
          <Pressable
            key={questao.ordem}
            onPress={() => onIrPara(indice)}
            disabled={desabilitada}
            accessibilityRole="button"
            accessibilityLabel={`Questão ${indice + 1}, ${DESCRICAO[questao.situacao]}`}
            accessibilityState={{ selected: ativa }}
            style={[estilos.numero, estilos[questao.situacao], ativa && estilos.ativa]}
          >
            <Texto
              style={[
                estilos.texto,
                questao.situacao === 'respondida' && !ativa && estilos.textoClaro,
                ativa && estilos.textoAtivo,
              ]}
            >
              {indice + 1}
            </Texto>
          </Pressable>
        )
      })}
    </View>
  )
})

const estilos = StyleSheet.create({
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: espacos.xs + 2 },
  numero: {
    width: '8.5%',
    minWidth: 28,
    aspectRatio: 1.15,
    borderRadius: raios.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendente: { backgroundColor: cores.placeholder },
  respondida: { backgroundColor: cores.verde },
  em_branco: { backgroundColor: cores.amarelo },
  ativa: { backgroundColor: cores.superficie, borderWidth: 1.5, borderColor: cores.azulPrimario },
  texto: { fontFamily: fontes.sansSemi, fontSize: 12, color: cores.textoSecundario },
  textoClaro: { color: cores.sobreEscuro },
  textoAtivo: { color: cores.azulPrimario },
})
