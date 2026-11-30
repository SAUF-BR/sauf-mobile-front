import { Redirect, Stack } from 'expo-router'
import { ConferindoAcesso } from '@/components/layout/ConferindoAcesso'
import { opcoesCabecalho } from '@/components/layout/opcoesCabecalho'
import { ROTAS } from '@/routes/paths'

// Criar, responder e revisar simulados exige assinatura ativa; sem ela, volta para a aba
// Simulados, que mostra o paywall
export default function SimuladoLayout() {
  return (
    <ConferindoAcesso>
      {({ ativa }) =>
        ativa ? (
          <Stack screenOptions={opcoesCabecalho}>
            <Stack.Screen name="configuracao" options={{ title: 'Novo simulado' }} />
            <Stack.Screen name="[simuladoId]/questoes" options={{ title: '', headerBackVisible: false, gestureEnabled: false }} />
            <Stack.Screen name="[simuladoId]/revisao" options={{ title: 'Revisão' }} />
          </Stack>
        ) : (
          <Redirect href={ROTAS.simulados} />
        )
      }
    </ConferindoAcesso>
  )
}
