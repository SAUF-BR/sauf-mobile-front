import type { ReactNode } from 'react'
import { RefreshControl, ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native'
import { cores, espacos } from '@/theme/tokens'

type TelaProps = ScrollViewProps & {
  children: ReactNode
  // Barra fixa no rodapé (ex.: "Como ingressar neste curso"), fora da rolagem
  rodape?: ReactNode
  // Puxar para atualizar
  atualizando?: boolean
  onAtualizar?: () => void
  semPadding?: boolean
}

/**
 * Casca rolável de toda tela. O safe area fica com o contentInsetAdjustmentBehavior
 * nativo (regra ui-safe-area-scroll das react-native-skills), sem SafeAreaView.
 */
export function Tela({
  children,
  rodape,
  atualizando,
  onAtualizar,
  semPadding = false,
  contentContainerStyle,
  ...rest
}: TelaProps) {
  return (
    <View style={estilos.raiz}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        style={estilos.raiz}
        contentContainerStyle={[!semPadding && estilos.conteudo, contentContainerStyle]}
        refreshControl={
          onAtualizar ? (
            <RefreshControl refreshing={Boolean(atualizando)} onRefresh={onAtualizar} tintColor={cores.verde} />
          ) : undefined
        }
        {...rest}
      >
        {children}
      </ScrollView>
      {rodape ? <View style={estilos.rodape}>{rodape}</View> : null}
    </View>
  )
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: espacos.md, gap: espacos.lg, paddingBottom: espacos.xl },
  rodape: {
    padding: espacos.md,
    paddingBottom: espacos.lg,
    gap: espacos.sm,
    backgroundColor: cores.superficie,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },
})
