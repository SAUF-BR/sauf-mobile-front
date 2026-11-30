import { CircleAlert } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'
import { cores, espacos, raios } from '@/theme/tokens'
import { Texto } from '../Texto/Texto'

// Mensagem de erro dentro de um formulário ou card (ex.: "E-mail ou senha incorretos")
export function AvisoErro({ mensagem }: { mensagem: string }) {
  return (
    <View style={estilos.aviso} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <CircleAlert size={18} color={cores.erro} />
      <Texto variante="pequeno" style={estilos.texto}>
        {mensagem}
      </Texto>
    </View>
  )
}

const estilos = StyleSheet.create({
  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.sm,
    padding: espacos.sm + 4,
    borderRadius: raios.md,
    backgroundColor: cores.erroSuave,
  },
  texto: { flex: 1, color: cores.erro },
})
