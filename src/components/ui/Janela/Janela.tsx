import { X } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { cores, espacos } from '@/theme/tokens'
import { Texto } from '../Texto/Texto'

type JanelaProps = {
  aberta: boolean
  onFechar: () => void
  titulo: string
  descricao?: string
  children: ReactNode
  // Fixo embaixo, fora da rolagem (ex.: botões de salvar)
  rodape?: ReactNode
}

/**
 * Janela nativa em folha (pageSheet no iOS) com título, X para fechar, conteúdo rolável
 * e rodapé fixo. Usada em "Favoritar curso", "Editar perfil" e "Alterar senha".
 */
export function Janela({ aberta, onFechar, titulo, descricao, children, rodape }: JanelaProps) {
  const { bottom } = useSafeAreaInsets()

  return (
    <Modal visible={aberta} animationType="slide" presentationStyle="pageSheet" onRequestClose={onFechar}>
      <KeyboardAvoidingView style={estilos.janela} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={estilos.cabecalho}>
          <View style={estilos.textos}>
            <Texto variante="titulo">{titulo}</Texto>
            {descricao ? (
              <Texto variante="pequeno" cor="secundario">
                {descricao}
              </Texto>
            ) : null}
          </View>
          <Pressable onPress={onFechar} accessibilityRole="button" accessibilityLabel="Fechar" hitSlop={espacos.sm}>
            <X size={22} color={cores.texto} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>

        {rodape ? (
          <View style={[estilos.rodape, { paddingBottom: Math.max(bottom, espacos.md) + espacos.md }]}>{rodape}</View>
        ) : null}
      </KeyboardAvoidingView>
    </Modal>
  )
}

const estilos = StyleSheet.create({
  janela: { flex: 1, backgroundColor: cores.fundo },
  cabecalho: {
    flexDirection: 'row',
    gap: espacos.md,
    padding: espacos.md,
    paddingTop: espacos.lg,
    backgroundColor: cores.creme,
  },
  textos: { flex: 1, gap: espacos.xs },
  conteudo: { padding: espacos.md, gap: espacos.md },
  rodape: { padding: espacos.md, gap: espacos.xs },
})
