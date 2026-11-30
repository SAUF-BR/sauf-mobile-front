import { ChevronRight } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { cores, espacos, raios } from '@/theme/tokens'
import { Texto } from '../Texto/Texto'

type ItemListaProps = {
  titulo: string
  descricao?: string
  icone?: ReactNode
  fundoIcone?: 'verde' | 'amarelo'
  // Conteúdo à direita no lugar da seta (ex.: contador, valor, interruptor)
  direita?: ReactNode
  onPress?: () => void
  perigo?: boolean
  semSeta?: boolean
}

// Linha de menu: ícone, título, descrição e seta (Mais, Minha conta)
export function ItemLista({ titulo, descricao, icone, fundoIcone = 'verde', direita, onPress, perigo = false, semSeta = false }: ItemListaProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [estilos.item, pressed && estilos.pressionado]}
    >
      {icone ? <View style={[estilos.icone, fundoIcone === 'amarelo' && estilos.iconeAmarelo]}>{icone}</View> : null}
      <View style={estilos.textos}>
        <Texto variante="corpoForte" style={perigo ? estilos.perigo : undefined}>
          {titulo}
        </Texto>
        {descricao ? (
          <Texto variante="pequeno" cor="secundario">
            {descricao}
          </Texto>
        ) : null}
      </View>
      {direita}
      {onPress && !semSeta ? <ChevronRight size={18} color={cores.cinza} /> : null}
    </Pressable>
  )
}

const estilos = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    paddingVertical: espacos.md - 2,
    paddingHorizontal: espacos.md,
    backgroundColor: cores.superficie,
  },
  pressionado: { backgroundColor: cores.fundo },
  icone: {
    width: 36,
    height: 36,
    borderRadius: raios.md,
    backgroundColor: cores.verdeSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconeAmarelo: { backgroundColor: cores.amareloSuave },
  textos: { flex: 1, gap: 2 },
  perigo: { color: cores.erro },
})
