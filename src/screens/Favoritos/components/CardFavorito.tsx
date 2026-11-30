import { type Href, Link } from 'expo-router'
import { Heart } from 'lucide-react-native'
import { memo, type ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Botao } from '@/components/ui/Botao/Botao'
import { Card } from '@/components/ui/Card/Card'
import { Checkbox } from '@/components/ui/Checkbox/Checkbox'
import { Imagem } from '@/components/ui/Imagem/Imagem'
import { Texto } from '@/components/ui/Texto/Texto'
import { cores, espacos, raios } from '@/theme/tokens'
import type { Metrica } from '../conteudo'

type CardFavoritoProps = {
  id: string
  nome: string
  nomeAcessivel: string
  imagem: { src: string | null; descricao: string; placeholder: string }
  tags: ReactNode
  detalhes: string
  metricas: Metrica[]
  link: { para: Href; rotulo: string }
  selecionado: boolean
  // Recebem o id: a mesma função serve a todos os cards (o React Compiler a mantém estável)
  onAlternarSelecao: (id: string) => void
  onRemover: (id: string) => void
}

export const CardFavorito = memo(function CardFavorito({
  id,
  nome,
  nomeAcessivel,
  imagem,
  tags,
  detalhes,
  metricas,
  link,
  selecionado,
  onAlternarSelecao,
  onRemover,
}: CardFavoritoProps) {
  return (
    <Card style={[estilos.card, selecionado && estilos.selecionado]}>
      <View style={estilos.topo}>
        <View accessibilityLabel={`Selecionar ${nomeAcessivel} para comparar`}>
          <Checkbox marcado={selecionado} onTrocar={() => onAlternarSelecao(id)} />
        </View>
        <Imagem src={imagem.src} descricao={imagem.descricao} rotuloPlaceholder={imagem.placeholder} style={estilos.imagem} />
        <View style={estilos.info}>
          <Texto variante="subtitulo" numberOfLines={2}>
            {nome}
          </Texto>
          <Texto variante="pequeno" cor="secundario">
            {detalhes}
          </Texto>
        </View>
      </View>

      <View style={estilos.tags}>{tags}</View>

      <View style={estilos.rodape}>
        <View style={estilos.metricas}>
          {metricas.map((metrica) => (
            <View key={metrica.rotulo}>
              <Texto variante="rotulo" cor="secundario">
                {metrica.rotulo}
              </Texto>
              <Texto variante="numero">{metrica.valor}</Texto>
            </View>
          ))}
        </View>
      </View>

      <View style={estilos.acoes}>
        <Pressable
          style={({ pressed }) => [estilos.remover, pressed && estilos.pressionado]}
          onPress={() => onRemover(id)}
          accessibilityRole="button"
          accessibilityLabel={`Remover ${nomeAcessivel} dos favoritos`}
        >
          <Heart size={14} color={cores.textoSecundario} fill={cores.textoSecundario} />
          <Texto variante="pequenoForte" cor="secundario">
            Remover
          </Texto>
        </Pressable>
        <View style={estilos.ver}>
          <Link href={link.para} asChild>
            <Botao tamanho="pequeno" accessibilityLabel={`${link.rotulo}: ${nomeAcessivel}`}>
              {link.rotulo}
            </Botao>
          </Link>
        </View>
      </View>
    </Card>
  )
})

const estilos = StyleSheet.create({
  card: { gap: espacos.md - 4 },
  selecionado: { borderColor: cores.verde },
  topo: { flexDirection: 'row', alignItems: 'center', gap: espacos.md - 4 },
  imagem: { width: 52, height: 52, borderRadius: raios.md },
  info: { flex: 1, gap: 2 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: espacos.xs },
  rodape: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: cores.borda,
    paddingTop: espacos.md - 4,
  },
  metricas: { flexDirection: 'row', flexWrap: 'wrap', gap: espacos.lg },
  acoes: { flexDirection: 'row', gap: espacos.sm },
  remover: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espacos.xs,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raios.md,
  },
  pressionado: { backgroundColor: cores.fundo },
  ver: { flex: 1 },
})
