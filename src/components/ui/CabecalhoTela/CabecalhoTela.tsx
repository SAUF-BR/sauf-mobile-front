import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { cores, espacos } from '@/theme/tokens'
import { Texto } from '../Texto/Texto'

type CabecalhoTelaProps = {
  titulo: ReactNode
  descricao?: string
  // Texto pequeno acima do título (ex.: "OLÁ, HELOÍSA", "GUIA DE INGRESSO")
  sobretitulo?: ReactNode
  children?: ReactNode
}

// Faixa creme do topo das telas, com o título serifado grande
export function CabecalhoTela({ titulo, descricao, sobretitulo, children }: CabecalhoTelaProps) {
  return (
    <View style={estilos.cabecalho}>
      {typeof sobretitulo === 'string' ? (
        <Texto variante="rotulo" cor="secundario">
          {sobretitulo}
        </Texto>
      ) : (
        sobretitulo
      )}
      {typeof titulo === 'string' ? (
        <Texto variante="tituloTela" accessibilityRole="header">
          {titulo}
        </Texto>
      ) : (
        titulo
      )}
      {descricao ? (
        <Texto variante="pequeno" cor="secundario">
          {descricao}
        </Texto>
      ) : null}
      {children}
    </View>
  )
}

const estilos = StyleSheet.create({
  cabecalho: {
    backgroundColor: cores.creme,
    paddingHorizontal: espacos.md,
    paddingTop: espacos.lg,
    paddingBottom: espacos.lg,
    gap: espacos.sm,
  },
})
