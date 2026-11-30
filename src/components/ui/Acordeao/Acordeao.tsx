import { Minus, Plus } from 'lucide-react-native'
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { cores, espacos, raios } from '@/theme/tokens'
import { Texto } from '../Texto/Texto'

type AcordeaoProps = {
  pergunta: string
  resposta: string
}

// Pergunta frequente que abre e fecha com um toque
export function Acordeao({ pergunta, resposta }: AcordeaoProps) {
  const [aberto, setAberto] = useState(false)
  const Icone = aberto ? Minus : Plus

  return (
    <View style={estilos.item}>
      <Pressable
        onPress={() => setAberto((atual) => !atual)}
        accessibilityRole="button"
        accessibilityState={{ expanded: aberto }}
        style={estilos.cabecalho}
      >
        <Texto variante="corpoForte" style={estilos.pergunta}>
          {pergunta}
        </Texto>
        <Icone size={18} color={cores.textoSecundario} />
      </Pressable>
      {aberto ? (
        <Animated.View entering={FadeIn.duration(150)} style={estilos.resposta}>
          <Texto variante="pequeno" cor="secundario">
            {resposta}
          </Texto>
        </Animated.View>
      ) : null}
    </View>
  )
}

const estilos = StyleSheet.create({
  item: {
    borderRadius: raios.md,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    padding: espacos.md,
  },
  pergunta: { flex: 1 },
  resposta: { paddingHorizontal: espacos.md, paddingBottom: espacos.md },
})
