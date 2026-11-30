import { StyleSheet, View } from 'react-native'
import { Card } from '@/components/ui/Card/Card'
import { Texto } from '@/components/ui/Texto/Texto'
import { obterStatusPergunta, type Pergunta, type Respostas, type StatusPergunta } from '@/features/testeVocacional'
import { cores, espacos, raios } from '@/theme/tokens'

const ROTULO_STATUS: Record<StatusPergunta, string> = {
  respondida: 'respondida',
  atual: 'pergunta atual',
  pendente: 'pendente',
}

type GradeProgressoProps = {
  perguntas: Pergunta[]
  numeroAtual: number
  respostas: Respostas
}

export function GradeProgresso({ perguntas, numeroAtual, respostas }: GradeProgressoProps) {
  return (
    <Card style={estilos.painel}>
      <Texto variante="subtitulo">Seu progresso</Texto>
      <View style={estilos.grade}>
        {perguntas.map((pergunta) => {
          const status = obterStatusPergunta(pergunta, numeroAtual, respostas)
          return (
            <View
              key={pergunta.id}
              style={[estilos.quadrado, estilos[status]]}
              accessibilityLabel={`Pergunta ${pergunta.numero}: ${ROTULO_STATUS[status]}`}
            />
          )
        })}
      </View>
      <Texto variante="pequeno" cor="secundario">
        Suas respostas são salvas automaticamente. Você pode voltar depois de onde parou.
      </Texto>
    </Card>
  )
}

const estilos = StyleSheet.create({
  painel: { gap: espacos.md - 4 },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: espacos.xs + 2 },
  // 10 por linha
  quadrado: { width: '8.4%', aspectRatio: 1.4, borderRadius: raios.sm },
  respondida: { backgroundColor: cores.verde },
  atual: { backgroundColor: cores.amarelo },
  pendente: { backgroundColor: cores.placeholder },
})
