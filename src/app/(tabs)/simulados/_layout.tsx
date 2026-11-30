import { Stack } from 'expo-router'
import { AcoesCabecalho } from '@/components/layout/AcoesCabecalho'
import { ConferindoAcesso } from '@/components/layout/ConferindoAcesso'
import { LogoCabecalho } from '@/components/layout/LogoCabecalho'
import { opcoesCabecalho } from '@/components/layout/opcoesCabecalho'

// As 4 telas de simulados ficam na mesma pilha e trocam entre si pelas abas do topo
const opcoesSimulados = {
  headerTitle: () => <LogoCabecalho />,
  headerRight: () => <AcoesCabecalho semFavoritos />,
  animation: 'none',
} as const

// Quem assina vê os simulados; quem não assina (ou não entrou) cai no paywall.
// Stack.Protected faz o redirecionamento sozinho quando a assinatura muda.
export default function SimuladosLayout() {
  return (
    <ConferindoAcesso>
      {({ ativa }) => (
        <Stack screenOptions={{ ...opcoesCabecalho, ...opcoesSimulados }}>
          <Stack.Protected guard={ativa}>
            <Stack.Screen name="index" />
            <Stack.Screen name="acompanhamento" options={{ headerBackVisible: false }} />
            <Stack.Screen name="cronometro" options={{ headerBackVisible: false }} />
            <Stack.Screen name="ranking" options={{ headerBackVisible: false }} />
          </Stack.Protected>
          <Stack.Protected guard={!ativa}>
            <Stack.Screen name="paywall" />
          </Stack.Protected>
        </Stack>
      )}
    </ConferindoAcesso>
  )
}
