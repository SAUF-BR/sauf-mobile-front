import { Check } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { cores, espacos, raios } from '@/theme/tokens'

type CheckboxProps = {
  marcado: boolean
  onTrocar: (marcado: boolean) => void
  children?: ReactNode
  desabilitado?: boolean
}

export function Checkbox({ marcado, onTrocar, children, desabilitado = false }: CheckboxProps) {
  return (
    <Pressable
      onPress={() => onTrocar(!marcado)}
      disabled={desabilitado}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: marcado, disabled: desabilitado }}
      hitSlop={espacos.xs}
      style={[estilos.linha, desabilitado && estilos.desabilitado]}
    >
      <View style={[estilos.caixa, marcado && estilos.marcado]}>
        {marcado ? <Check size={14} color={cores.sobreEscuro} strokeWidth={3} /> : null}
      </View>
      {children ? <View style={estilos.conteudo}>{children}</View> : null}
    </Pressable>
  )
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm + 2 },
  caixa: {
    width: 22,
    height: 22,
    borderRadius: raios.sm,
    borderWidth: 1.5,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marcado: { backgroundColor: cores.verde, borderColor: cores.verde },
  conteudo: { flex: 1 },
  desabilitado: { opacity: 0.5 },
})
