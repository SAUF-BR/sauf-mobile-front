import {
  InstrumentSerif_400Regular,
  InstrumentSerif_400Regular_Italic,
} from '@expo-google-fonts/instrument-serif'
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans'
import { useFonts } from 'expo-font'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { opcoesCabecalho } from '@/components/layout/opcoesCabecalho'
import { QueryProvider } from '@/providers/QueryProvider'

// Sem âncora, o modal (auth) seria o primeiro da pilha e viraria um card em vez de modal
export const unstable_settings = { anchor: '(tabs)' }

SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  // useFonts (e não o config plugin do expo-font) para as fontes funcionarem também no
  // Expo Go; o splash segura a tela até elas carregarem
  const [fontesCarregadas, erroFontes] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
  })
  const pronto = fontesCarregadas || Boolean(erroFontes)

  useEffect(() => {
    if (pronto) SplashScreen.hideAsync()
  }, [pronto])

  if (!pronto) return null

  return (
    <QueryProvider>
      <StatusBar style="light" />
      <Stack screenOptions={opcoesCabecalho}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="curso/[cursoId]" options={{ title: '' }} />
        <Stack.Screen name="universidade/[universidadeId]" options={{ title: '' }} />
        <Stack.Screen name="notificacoes" options={{ title: 'Notificações' }} />
        <Stack.Screen name="formas-de-ingresso" options={{ title: 'Formas de ingresso' }} />
        <Stack.Screen name="teste-vocacional" options={{ headerShown: false }} />
        <Stack.Screen name="simulado" options={{ headerShown: false }} />
        <Stack.Screen name="planos" options={{ title: 'Planos' }} />
        <Stack.Screen name="documento/[tipo]" options={{ title: '', presentation: 'modal' }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false, presentation: 'modal' }} />
      </Stack>
    </QueryProvider>
  )
}
