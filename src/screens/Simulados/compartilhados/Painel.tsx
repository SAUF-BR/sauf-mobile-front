import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { Card } from '@/components/ui/Card/Card'
import { Texto } from '@/components/ui/Texto/Texto'
import { espacos } from '@/theme/tokens'

type PainelProps = {
  titulo: string
  subtitulo?: string
  acoes?: ReactNode
  children: ReactNode
}

// Card com título dos painéis de acompanhamento, cronômetro e ranking
export function Painel({ titulo, subtitulo, acoes, children }: PainelProps) {
  return (
    <Card style={estilos.painel}>
      <View style={estilos.topo}>
        <View style={estilos.textos}>
          <Texto variante="subtitulo">{titulo}</Texto>
          {subtitulo ? (
            <Texto variante="pequeno" cor="secundario">
              {subtitulo}
            </Texto>
          ) : null}
        </View>
        {acoes}
      </View>
      {children}
    </Card>
  )
}

const estilos = StyleSheet.create({
  painel: { gap: espacos.md },
  topo: { flexDirection: 'row', alignItems: 'flex-start', gap: espacos.sm },
  textos: { flex: 1, gap: 2 },
})
