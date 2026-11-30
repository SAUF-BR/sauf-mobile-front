import { Stack } from 'expo-router'
import { opcoesCabecalho } from '@/components/layout/opcoesCabecalho'

export default function MaisLayout() {
  return (
    <Stack screenOptions={opcoesCabecalho}>
      <Stack.Screen name="index" options={{ title: 'Mais' }} />
      <Stack.Screen name="calendario" options={{ title: 'Calendário' }} />
      <Stack.Screen name="favoritos" options={{ title: 'Meus favoritos' }} />
      <Stack.Screen name="minha-conta" options={{ title: 'Minha conta' }} />
    </Stack>
  )
}
