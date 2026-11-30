import { Image } from 'expo-image'
import { StyleSheet, Text, View } from 'react-native'
import { obterIniciais } from '@/lib/utils'
import { cores, fontes } from '@/theme/tokens'

type AvatarProps = {
  nome: string
  fotoUrl?: string | null
  tamanho?: number
  cor?: 'amarelo' | 'neutro'
}

export function Avatar({ nome, fotoUrl, tamanho = 36, cor = 'amarelo' }: AvatarProps) {
  const dimensao = { width: tamanho, height: tamanho, borderRadius: tamanho / 2 }

  return (
    <View
      style={[estilos.avatar, dimensao, cor === 'neutro' && estilos.neutro]}
      accessibilityLabel={nome}
    >
      {fotoUrl ? (
        <Image source={fotoUrl} style={dimensao} contentFit="cover" />
      ) : (
        <Text style={[estilos.iniciais, { fontSize: tamanho * 0.36 }, cor === 'neutro' && estilos.iniciaisNeutro]}>
          {obterIniciais(nome)}
        </Text>
      )}
    </View>
  )
}

const estilos = StyleSheet.create({
  avatar: {
    backgroundColor: cores.amarelo,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  neutro: { backgroundColor: cores.placeholder },
  iniciais: { fontFamily: fontes.sansNegrito, color: cores.azulPrimario },
  iniciaisNeutro: { color: cores.textoSecundario },
})
