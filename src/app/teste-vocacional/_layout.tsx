import { Stack } from 'expo-router'
import { opcoesCabecalho } from '@/components/layout/opcoesCabecalho'

export default function TesteVocacionalLayout() {
  return (
    <Stack screenOptions={opcoesCabecalho}>
      <Stack.Screen name="index" options={{ title: 'Teste vocacional' }} />
      <Stack.Screen name="perguntas" options={{ title: '', headerBackVisible: false, gestureEnabled: false }} />
      <Stack.Screen name="resultado" options={{ title: 'Resultado' }} />
    </Stack>
  )
}
