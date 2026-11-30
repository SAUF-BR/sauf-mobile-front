import { ScrollView, StyleSheet } from 'react-native'
import { espacos } from '@/theme/tokens'
import { Chip } from '../Chip/Chip'

export type Aba<T extends string> = { valor: T; rotulo: string }

type AbasProps<T extends string> = {
  abas: readonly Aba<T>[]
  ativa: T
  onTrocar: (valor: T) => void
}

// Fileira de pílulas com rolagem lateral (Visão geral · Mercado · Parecidos, PROUni · SISU...)
export function Abas<T extends string>({ abas, ativa, onTrocar }: AbasProps<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={estilos.lista}
      accessibilityRole="tablist"
    >
      {abas.map((aba) => (
        <Chip key={aba.valor} selecionado={aba.valor === ativa} onPress={() => onTrocar(aba.valor)}>
          {aba.rotulo}
        </Chip>
      ))}
    </ScrollView>
  )
}

const estilos = StyleSheet.create({
  lista: { gap: espacos.sm, paddingHorizontal: espacos.md, paddingVertical: espacos.sm },
})
