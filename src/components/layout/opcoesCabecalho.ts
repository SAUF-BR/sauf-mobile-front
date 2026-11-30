import type { NativeStackNavigationOptions } from 'expo-router'
import { cores, fontes } from '@/theme/tokens'

// Cabeçalho escuro de todas as pilhas (mesma faixa azul do header do web)
export const opcoesCabecalho: NativeStackNavigationOptions = {
  headerStyle: { backgroundColor: cores.azulPrimario },
  headerTintColor: cores.sobreEscuro,
  headerTitleStyle: { fontFamily: fontes.sansSemi, fontSize: 16 },
  headerShadowVisible: false,
  headerBackButtonDisplayMode: 'minimal',
  headerTitleAlign: 'left',
  contentStyle: { backgroundColor: cores.fundo },
}
