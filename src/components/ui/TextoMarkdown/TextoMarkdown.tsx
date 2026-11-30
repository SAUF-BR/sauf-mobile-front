import { Fragment } from 'react'
import { StyleSheet, View } from 'react-native'
import { type MarkedStyles, type RendererInterface, useMarkdown } from 'react-native-marked'
import { cores, espacos, fontes, raios, tamanhos } from '@/theme/tokens'

type TextoMarkdownProps = {
  conteudo: string
  // Troca a forma de desenhar alguns elementos (ex.: imagens das questões dos simulados)
  renderer?: RendererInterface
  // Estilos que somam aos padrões (ex.: texto maior no enunciado)
  estilos?: MarkedStyles
}

/**
 * Texto em Markdown (com tabelas GFM) nas cores e fontes do app. Usa o hook do
 * react-native-marked, que devolve os blocos prontos: assim o texto fica dentro da
 * rolagem da própria tela, sem uma lista rolável dentro de outra. HTML no texto não é
 * interpretado (igual ao react-markdown do web).
 */
export function TextoMarkdown({ conteudo, renderer, estilos }: TextoMarkdownProps) {
  const elementos = useMarkdown(conteudo, {
    colorScheme: 'light',
    styles: estilos ? { ...estilosMarkdown, ...estilos } : estilosMarkdown,
    theme: TEMA,
    renderer,
  })

  return (
    <View>
      {elementos.map((elemento, indice) => (
        // A lista de blocos só muda quando o texto inteiro muda
        <Fragment key={indice}>{elemento}</Fragment>
      ))}
    </View>
  )
}

const TEMA = {
  colors: {
    background: cores.fundo,
    code: cores.creme,
    link: cores.verde,
    text: cores.texto,
    border: cores.borda,
  },
}

const estilosMarkdown: MarkedStyles = StyleSheet.create({
  text: { fontFamily: fontes.sans, fontSize: tamanhos.corpo, lineHeight: 24, color: cores.texto },
  paragraph: { paddingVertical: espacos.xs },
  strong: { fontFamily: fontes.sansNegrito },
  em: { fontStyle: 'italic' },
  link: { color: cores.verde, fontFamily: fontes.sansSemi, textDecorationLine: 'underline' },
  h1: { fontFamily: fontes.serif, fontSize: tamanhos.titulo, color: cores.azulPrimario, marginTop: espacos.md },
  h2: { fontFamily: fontes.sansNegrito, fontSize: tamanhos.destaque, color: cores.azulPrimario, marginTop: espacos.md },
  h3: { fontFamily: fontes.sansSemi, fontSize: tamanhos.corpo, color: cores.azulPrimario, marginTop: espacos.sm },
  li: { fontFamily: fontes.sans, fontSize: tamanhos.corpo, lineHeight: 24, color: cores.texto },
  codespan: { fontFamily: fontes.sansMedia, backgroundColor: cores.creme },
  code: { backgroundColor: cores.creme, borderRadius: raios.md, padding: espacos.sm },
  hr: { backgroundColor: cores.borda, marginVertical: espacos.md },
  blockquote: { borderLeftColor: cores.amarelo, backgroundColor: cores.creme, padding: espacos.sm },
  table: { borderColor: cores.borda, borderRadius: raios.sm },
  tableCell: { padding: espacos.sm, borderColor: cores.borda },
  image: { borderRadius: raios.md },
})
