import { StyleSheet, View } from 'react-native'
import { cores, raios } from '@/theme/tokens'

type BarraProgressoProps = {
  // De 0 a 1
  progresso: number
  cor?: string
  corTrilho?: string
  altura?: number
}

export function BarraProgresso({
  progresso,
  cor = cores.verde,
  corTrilho = cores.borda,
  altura = 6,
}: BarraProgressoProps) {
  const fracao = Math.min(1, Math.max(0, progresso))

  return (
    <View
      style={[estilos.trilho, { backgroundColor: corTrilho, height: altura }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(fracao * 100) }}
    >
      <View style={[estilos.preenchimento, { backgroundColor: cor, width: `${fracao * 100}%` }]} />
    </View>
  )
}

const estilos = StyleSheet.create({
  trilho: { borderRadius: raios.total, overflow: 'hidden', alignSelf: 'stretch' },
  preenchimento: { height: '100%', borderRadius: raios.total },
})
