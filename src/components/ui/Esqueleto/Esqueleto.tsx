import { useEffect } from 'react'
import { StyleSheet, type DimensionValue } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'
import { cores, raios } from '@/theme/tokens'

type EsqueletoProps = {
  largura?: DimensionValue
  altura?: number
  raio?: number
}

// Bloco cinza pulsando no lugar do conteúdo que ainda está carregando (só opacity, na GPU)
export function Esqueleto({ largura = '100%', altura = 16, raio = raios.sm }: EsqueletoProps) {
  const opacidade = useSharedValue(1)

  useEffect(() => {
    opacidade.value = withRepeat(withTiming(0.45, { duration: 700 }), -1, true)
  }, [opacidade])

  const animado = useAnimatedStyle(() => ({ opacity: opacidade.value }))

  return <Animated.View style={[estilos.bloco, { width: largura, height: altura, borderRadius: raio }, animado]} />
}

const estilos = StyleSheet.create({
  bloco: { backgroundColor: cores.placeholder },
})
