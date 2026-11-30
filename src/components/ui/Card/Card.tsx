import { StyleSheet, View, type ViewProps } from 'react-native'
import { cores, espacos, raios } from '@/theme/tokens'

type CardProps = ViewProps & {
  // 'creme' é o fundo bege dos destaques ("Sua chance estimada", "Resumo"...)
  fundo?: 'branco' | 'creme' | 'amarelo' | 'verde'
  semPadding?: boolean
}

// Só o contorno visual (fundo, borda, cantos). Não sabe o que tem dentro
export function Card({ fundo = 'branco', semPadding = false, style, ...rest }: CardProps) {
  return <View style={[estilos.card, estilos[fundo], semPadding && estilos.semPadding, style]} {...rest} />
}

const estilos = StyleSheet.create({
  card: {
    borderRadius: raios.lg,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: espacos.md,
    gap: espacos.sm,
    overflow: 'hidden',
  },
  branco: { backgroundColor: cores.superficie },
  creme: { backgroundColor: cores.creme },
  amarelo: { backgroundColor: '#FDF8E9', borderColor: '#EED89A' },
  verde: { backgroundColor: cores.verdeSuave, borderColor: '#C9DDD2' },
  semPadding: { padding: 0, gap: 0 },
})
