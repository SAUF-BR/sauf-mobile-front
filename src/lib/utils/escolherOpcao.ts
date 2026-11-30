import { ActionSheetIOS, Alert, Platform } from 'react-native'

type Opcao<T> = { valor: T; rotulo: string }

// Lista de opções nativa (ActionSheet no iOS, Alert no Android) para ordenações e escolhas curtas
export function escolherOpcao<T>(titulo: string, opcoes: readonly Opcao<T>[], onEscolher: (valor: T) => void) {
  if (Platform.OS === 'ios') {
    ActionSheetIOS.showActionSheetWithOptions(
      { title: titulo, options: [...opcoes.map((opcao) => opcao.rotulo), 'Cancelar'], cancelButtonIndex: opcoes.length },
      (indice) => {
        const escolhida = opcoes[indice]
        if (escolhida) onEscolher(escolhida.valor)
      },
    )
    return
  }

  Alert.alert(titulo, undefined, [
    ...opcoes.map((opcao) => ({ text: opcao.rotulo, onPress: () => onEscolher(opcao.valor) })),
    { text: 'Cancelar', style: 'cancel' as const },
  ])
}
