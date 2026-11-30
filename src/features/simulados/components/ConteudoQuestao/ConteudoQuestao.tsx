import { memo, type ReactNode } from 'react'
import { type ImageStyle, StyleSheet, Text } from 'react-native'
import { type MarkedStyles, Renderer } from 'react-native-marked'
import { TextoMarkdown } from '@/components/ui/TextoMarkdown/TextoMarkdown'
import { cores, fontes, tamanhos } from '@/theme/tokens'
import { ImagemQuestao } from './ImagemQuestao'
import { urlSegura } from './imagens'

// Imagens: só http(s) (qualquer outro esquema, como data: ou javascript:, vira o texto
// alternativo), desenhadas com expo-image e "Tentar de novo" se falharem
class RendererQuestao extends Renderer {
  image(uri: string, alt?: string, _style?: ImageStyle, title?: string): ReactNode {
    const descricao = alt || title || ''
    if (!urlSegura(uri)) return <Text key={this.getKey()}>{descricao}</Text>
    return <ImagemQuestao key={this.getKey()} src={uri} descricao={descricao} />
  }
}

const renderer = new RendererQuestao({ selectable: false })

type ConteudoQuestaoProps = {
  texto: string
  // O comando da questão vem em destaque (negrito, cor da marca)
  destaque?: boolean
}

// Markdown do banco (texto-base, comando e alternativas), com tabelas. Títulos ficam todos
// no mesmo nível, como no web.
export const ConteudoQuestao = memo(function ConteudoQuestao({ texto, destaque = false }: ConteudoQuestaoProps) {
  return <TextoMarkdown conteudo={texto} renderer={renderer} estilos={destaque ? estilosDestaque : estilosBase} />
})

const titulo = { fontFamily: fontes.sansSemi, fontSize: tamanhos.corpo, color: cores.azulPrimario, marginTop: 8 }

const estilosBase: MarkedStyles = StyleSheet.create({
  text: { fontFamily: fontes.sans, fontSize: tamanhos.destaque - 1, lineHeight: 25, color: cores.texto },
  h1: titulo,
  h2: titulo,
  h3: titulo,
  h4: titulo,
  h5: titulo,
  h6: titulo,
})

const estilosDestaque: MarkedStyles = StyleSheet.create({
  ...estilosBase,
  text: { fontFamily: fontes.sansSemi, fontSize: tamanhos.destaque - 1, lineHeight: 25, color: cores.azulPrimario },
})
