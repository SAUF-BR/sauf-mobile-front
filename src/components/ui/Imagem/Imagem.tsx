import { Image } from 'expo-image'
import { StyleSheet, View, type ImageStyle, type StyleProp } from 'react-native'
import { cores, fontes } from '@/theme/tokens'
import { Texto } from '../Texto/Texto'

type ImagemProps = {
  src: string | null | undefined
  descricao: string
  rotuloPlaceholder?: string
  // Tamanho e proporção vêm de quem usa (ex.: { aspectRatio: 16 / 9 })
  style?: StyleProp<ImageStyle>
}

/**
 * Mostra a imagem quando existir `src` (expo-image, com cache em disco); caso contrário,
 * um placeholder no lugar, igual ao web.
 */
export function Imagem({ src, descricao, rotuloPlaceholder, style }: ImagemProps) {
  if (src) {
    return (
      <Image
        source={src}
        accessibilityLabel={descricao}
        contentFit="cover"
        transition={150}
        style={[estilos.base, style]}
      />
    )
  }

  return (
    <View style={[estilos.base, estilos.placeholder, style]} accessibilityLabel={descricao} accessibilityRole="image">
      {rotuloPlaceholder ? (
        <Texto variante="pequeno" style={estilos.rotulo}>
          {rotuloPlaceholder}
        </Texto>
      ) : null}
    </View>
  )
}

const estilos = StyleSheet.create({
  base: { backgroundColor: cores.placeholder, overflow: 'hidden' },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  rotulo: { fontFamily: fontes.sans, color: cores.cinza, letterSpacing: 0.5 },
})
