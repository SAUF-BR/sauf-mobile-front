import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Texto } from '@/components/ui/Texto/Texto'
import { separarParagrafos } from '@/features/cursos'
import { espacos } from '@/theme/tokens'

type TextoDoSiteProps = {
  // Texto puro vindo do site da universidade (sem HTML)
  texto: string
  // Acima de quantos caracteres o texto começa recolhido
  limite?: number
}

// Parágrafos do site com as quebras preservadas; textos longos começam recolhidos
export function TextoDoSite({ texto, limite = 600 }: TextoDoSiteProps) {
  const [aberto, setAberto] = useState(false)
  const longo = texto.length > limite
  const recolhido = longo && !aberto

  return (
    <View style={estilos.texto}>
      <View>
        {separarParagrafos(texto).map((paragrafo, indice) => (
          <Texto key={indice} cor="secundario" numberOfLines={recolhido ? 6 : undefined} style={estilos.paragrafo}>
            {paragrafo}
          </Texto>
        ))}
      </View>
      {longo ? (
        <Pressable onPress={() => setAberto((valor) => !valor)} accessibilityRole="button" accessibilityState={{ expanded: aberto }}>
          <Texto variante="pequenoForte" cor="destaque">
            {aberto ? 'Mostrar menos' : 'Ler texto completo'}
          </Texto>
        </Pressable>
      ) : null}
    </View>
  )
}

const estilos = StyleSheet.create({
  texto: { gap: espacos.sm },
  paragrafo: { marginBottom: espacos.sm },
})
