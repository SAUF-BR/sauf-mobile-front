import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { cores, espacos, fontes, raios } from '@/theme/tokens'

type TagProps = {
  variante?: 'destaque' | 'neutro' | 'assinante' | 'erro' | 'escuro'
  children: ReactNode
}

export function Tag({ variante = 'neutro', children }: TagProps) {
  return (
    <View style={[estilos.tag, estilos[variante]]}>
      <Text style={[estilos.texto, estilosTexto[variante]]}>{children}</Text>
    </View>
  )
}

const estilos = StyleSheet.create({
  tag: {
    alignSelf: 'flex-start',
    borderRadius: raios.sm,
    paddingHorizontal: espacos.sm,
    paddingVertical: 3,
  },
  destaque: { backgroundColor: cores.verdeSuave },
  neutro: { backgroundColor: cores.creme },
  assinante: { backgroundColor: cores.amareloSuave },
  erro: { backgroundColor: cores.erroSuave },
  escuro: { backgroundColor: cores.verde },
  texto: { fontFamily: fontes.sansMedia, fontSize: 12 },
})

const estilosTexto = StyleSheet.create({
  destaque: { color: cores.verde },
  neutro: { color: cores.textoSecundario },
  assinante: { color: cores.amareloEscuro },
  erro: { color: cores.erro },
  escuro: { color: cores.sobreEscuro },
})
