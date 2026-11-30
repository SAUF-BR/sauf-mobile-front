import { Stack } from 'expo-router'
import { X } from 'lucide-react-native'
import { Pressable } from 'react-native'
import { LogoCabecalho } from '@/components/layout/LogoCabecalho'
import { opcoesCabecalho } from '@/components/layout/opcoesCabecalho'
import { useFecharJanela } from '@/hooks/useFecharJanela'
import { cores, espacos } from '@/theme/tokens'

function BotaoFechar() {
  const fechar = useFecharJanela()

  return (
    <Pressable onPress={fechar} accessibilityRole="button" accessibilityLabel="Fechar" hitSlop={espacos.sm}>
      <X size={22} color={cores.sobreEscuro} />
    </Pressable>
  )
}

// Entrar, criar conta e recuperar a senha abrem juntos numa janela (modal) por cima do app:
// ao terminar, um único dismiss volta para onde a pessoa estava
export default function AutenticacaoLayout() {
  return (
    <Stack screenOptions={{ ...opcoesCabecalho, headerTitle: () => <LogoCabecalho /> }}>
      <Stack.Screen
        name="login"
        options={{
          headerStyle: { backgroundColor: cores.verdeFundo },
          headerTitle: '',
          headerLeft: () => <BotaoFechar />,
        }}
      />
      <Stack.Screen name="cadastro" />
      <Stack.Screen name="esqueci-senha" options={{ headerTitle: 'Esqueci minha senha' }} />
    </Stack>
  )
}
