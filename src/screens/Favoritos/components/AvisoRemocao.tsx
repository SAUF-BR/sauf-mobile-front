import { Pressable, StyleSheet, View } from 'react-native'
import { Texto } from '@/components/ui/Texto/Texto'
import { cores, espacos, raios } from '@/theme/tokens'

type AvisoRemocaoProps = {
  nomeItem: string | null
  onDesfazer: () => void
}

// "Você removeu X. Desfazer" — some sozinho depois de alguns segundos (useFavoritos)
export function AvisoRemocao({ nomeItem, onDesfazer }: AvisoRemocaoProps) {
  if (!nomeItem) return null

  return (
    <View style={estilos.aviso} accessibilityLiveRegion="polite">
      <Texto variante="pequeno" cor="secundario" style={estilos.texto}>
        Você removeu <Texto variante="pequenoForte">{nomeItem}</Texto>.
      </Texto>
      <Pressable onPress={onDesfazer} hitSlop={espacos.sm} accessibilityRole="button">
        <Texto variante="pequenoForte" cor="destaque">
          Desfazer
        </Texto>
      </Pressable>
    </View>
  )
}

const estilos = StyleSheet.create({
  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    padding: espacos.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: cores.borda,
    borderRadius: raios.lg,
  },
  texto: { flex: 1 },
})
