import { StyleSheet, Text } from 'react-native'
import { cores, fontes } from '@/theme/tokens'

// "SAUF.BR" do cabeçalho, com o ponto amarelo da marca
export function LogoCabecalho() {
  return (
    <Text style={estilos.logo} accessibilityRole="header" accessibilityLabel="SAUF.BR">
      SAUF<Text style={estilos.ponto}>.</Text>BR
    </Text>
  )
}

const estilos = StyleSheet.create({
  logo: { fontFamily: fontes.sansNegrito, fontSize: 17, color: cores.sobreEscuro, letterSpacing: 0.3 },
  ponto: { color: cores.amarelo },
})
