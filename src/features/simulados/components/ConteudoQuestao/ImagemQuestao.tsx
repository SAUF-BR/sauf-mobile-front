import { Image } from 'expo-image'
import { ImageOff, RotateCw } from 'lucide-react-native'
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Texto } from '@/components/ui/Texto/Texto'
import { cores, espacos, raios } from '@/theme/tokens'

type Estado = 'carregando' | 'pronta' | 'erro'

// A nova tentativa muda a URL para não reaproveitar a falha do cache
function comTentativa(url: string, tentativa: number) {
  if (tentativa === 0) return url
  return `${url}${url.includes('?') ? '&' : '?'}tentativa=${tentativa}`
}

// Imagem da questão em largura total, na proporção real, com "Tentar de novo" se falhar
export function ImagemQuestao({ src, descricao }: { src: string; descricao: string }) {
  const [estado, setEstado] = useState<Estado>('carregando')
  const [tentativa, setTentativa] = useState(0)
  const [proporcao, setProporcao] = useState(4 / 3)

  if (estado === 'erro') {
    return (
      <View style={estilos.erro} accessibilityRole="alert">
        <View style={estilos.linha}>
          <ImageOff size={18} color={cores.erro} />
          <Texto variante="pequenoForte">Não foi possível carregar a imagem.</Texto>
        </View>
        {/* A descrição ajuda a responder mesmo sem a imagem */}
        {descricao ? (
          <Texto variante="pequeno" cor="secundario">
            {descricao}
          </Texto>
        ) : null}
        <Pressable
          style={estilos.linha}
          onPress={() => {
            setEstado('carregando')
            setTentativa((atual) => atual + 1)
          }}
          accessibilityRole="button"
        >
          <RotateCw size={14} color={cores.verde} />
          <Texto variante="pequenoForte" cor="destaque">
            Tentar de novo
          </Texto>
        </Pressable>
      </View>
    )
  }

  return (
    <View style={estilos.moldura}>
      {estado === 'carregando' ? (
        <View style={[StyleSheet.absoluteFill, estilos.carregando]} accessibilityLabel="Carregando imagem" />
      ) : null}
      <Image
        source={{ uri: comTentativa(src, tentativa) }}
        style={[estilos.imagem, { aspectRatio: proporcao }]}
        contentFit="contain"
        accessibilityLabel={descricao}
        onLoad={(evento) => {
          const { width, height } = evento.source
          if (width > 0 && height > 0) setProporcao(width / height)
          setEstado('pronta')
        }}
        onError={() => setEstado('erro')}
      />
    </View>
  )
}

const estilos = StyleSheet.create({
  moldura: { marginVertical: espacos.sm, borderRadius: raios.md, overflow: 'hidden' },
  imagem: { width: '100%' },
  carregando: { backgroundColor: cores.placeholder },
  erro: {
    gap: espacos.xs,
    marginVertical: espacos.sm,
    padding: espacos.md - 4,
    borderRadius: raios.md,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.fundo,
  },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espacos.xs },
})
