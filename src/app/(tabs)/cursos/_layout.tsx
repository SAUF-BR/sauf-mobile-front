import { Stack } from 'expo-router'
import { opcoesCabecalho } from '@/components/layout/opcoesCabecalho'

export default function CursosLayout() {
  return (
    <Stack screenOptions={opcoesCabecalho}>
      <Stack.Screen name="index" options={{ title: 'Cursos' }} />
      <Stack.Screen
        name="filtros"
        options={{
          title: 'Filtros',
          presentation: 'formSheet',
          sheetGrabberVisible: true,
          sheetAllowedDetents: [0.85, 1],
          headerShown: false,
        }}
      />
    </Stack>
  )
}
