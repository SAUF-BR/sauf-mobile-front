import { router, useNavigation } from 'expo-router'

/**
 * Fecha a janela (modal) inteira em que a tela está, mesmo que a pessoa já tenha avançado
 * dentro dela (ex.: Entrar → Criar conta). Volta para onde estava antes de abrir; aberta
 * direto por um link, cai no início.
 */
export function useFecharJanela() {
  const navigation = useNavigation()

  return () => {
    const janela = navigation.getParent()
    if (janela?.canGoBack()) janela.goBack()
    else router.replace('/')
  }
}
