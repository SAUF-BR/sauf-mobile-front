import { Stack } from 'expo-router'
import { opcoesCabecalho } from '@/components/layout/opcoesCabecalho'

import { AcoesCabecalho } from '@/components/layout/AcoesCabecalho'
import { LogoCabecalho } from '@/components/layout/LogoCabecalho'

export default function UniversidadesLayout() {
  return (
    <Stack screenOptions={opcoesCabecalho}>
      <Stack.Screen
        name="index"
        options={{ headerTitle: () => <LogoCabecalho />, headerRight: () => <AcoesCabecalho /> }}
      />
    </Stack>
  )
}
