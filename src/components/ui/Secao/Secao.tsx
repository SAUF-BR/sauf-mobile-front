import { Link, type Href } from 'expo-router'
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { espacos } from '@/theme/tokens'
import { Texto } from '../Texto/Texto'

type SecaoProps = {
  titulo: string
  descricao?: string
  // Link "Ver todos" à direita do título
  acao?: { rotulo: string; href: Href }
  children: ReactNode
}

// Bloco de conteúdo com título serifado ("Próximos prazos", "Sobre a universidade"...)
export function Secao({ titulo, descricao, acao, children }: SecaoProps) {
  return (
    <View style={estilos.secao}>
      <View style={estilos.cabecalho}>
        <View style={estilos.textos}>
          <Texto variante="titulo" accessibilityRole="header">
            {titulo}
          </Texto>
          {descricao ? (
            <Texto variante="pequeno" cor="secundario">
              {descricao}
            </Texto>
          ) : null}
        </View>
        {acao ? (
          <Link href={acao.href} asChild>
            <Pressable hitSlop={espacos.sm} accessibilityRole="link">
              <Texto variante="pequenoForte" cor="destaque">
                {acao.rotulo}
              </Texto>
            </Pressable>
          </Link>
        ) : null}
      </View>
      {children}
    </View>
  )
}

const estilos = StyleSheet.create({
  secao: { gap: espacos.md },
  cabecalho: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: espacos.md },
  textos: { flex: 1, gap: 2 },
})
