import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { cores, espacos, fontes, raios } from '@/theme/tokens'

type ChipProps = {
  children: ReactNode
  selecionado?: boolean
  onPress?: () => void
  // Ícone à direita (ex.: o X para tirar um filtro)
  iconeDireita?: ReactNode
  contador?: number
  // Aparece apagado e não responde ao toque (ex.: vestibulares "em breve")
  desabilitado?: boolean
}

// Pílula tocável: filtros, buscas populares e opções de escolha única
export function Chip({ children, selecionado = false, onPress, iconeDireita, contador, desabilitado = false }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={desabilitado}
      accessibilityRole="button"
      accessibilityState={{ selected: selecionado, disabled: desabilitado }}
      style={({ pressed }) => [
        estilos.chip,
        selecionado && estilos.selecionado,
        pressed && estilos.pressionado,
        desabilitado && estilos.desabilitado,
      ]}
    >
      <Text style={[estilos.texto, selecionado && estilos.textoSelecionado]}>{children}</Text>
      {contador !== undefined && (
        <View style={estilos.contador}>
          <Text style={estilos.textoContador}>{contador}</Text>
        </View>
      )}
      {iconeDireita}
    </Pressable>
  )
}

const estilos = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.xs,
    borderRadius: raios.total,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
    paddingHorizontal: espacos.md,
    paddingVertical: espacos.sm,
  },
  selecionado: { backgroundColor: cores.verde, borderColor: cores.verde },
  pressionado: { opacity: 0.8 },
  desabilitado: { opacity: 0.45 },
  texto: { fontFamily: fontes.sansMedia, fontSize: 13, color: cores.texto },
  textoSelecionado: { color: cores.sobreEscuro, fontFamily: fontes.sansSemi },
  contador: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  textoContador: { fontFamily: fontes.sansSemi, fontSize: 11, color: cores.sobreEscuro },
})
