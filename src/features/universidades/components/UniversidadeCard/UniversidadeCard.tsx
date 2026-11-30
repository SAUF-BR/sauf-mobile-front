import { router } from 'expo-router'
import { ChevronRight } from 'lucide-react-native'
import { memo } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Imagem } from '@/components/ui/Imagem/Imagem'
import { Texto } from '@/components/ui/Texto/Texto'
import { formatarInteiro } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, raios } from '@/theme/tokens'
import type { Universidade } from '../../types'
import { obterNomeCurto, ROTULO_TIPO_UNIVERSIDADE } from '../../utils'

type UniversidadeCardProps = {
  universidade: Universidade
}

// Linha compacta (logo, nome, tipo e total de cursos) da Home
export const UniversidadeCard = memo(function UniversidadeCard({ universidade }: UniversidadeCardProps) {
  const nomeCurto = obterNomeCurto(universidade)

  return (
    // router.navigate em vez de <Link asChild>, que descarta o style em função do Pressable
    <Pressable
      onPress={() => router.navigate(ROTAS.universidadeDetalhe(universidade.id))}
      accessibilityRole="link"
      accessibilityLabel={universidade.nome}
      style={({ pressed }) => [estilos.card, pressed && estilos.pressionado]}
    >
      <Imagem src={universidade.logoUrl} descricao={`Logo ${nomeCurto}`} rotuloPlaceholder="logo" style={estilos.logo} />
      <View style={estilos.info}>
        <Texto variante="corpoForte" numberOfLines={1}>
          {nomeCurto}
        </Texto>
        <Texto variante="pequeno" cor="secundario">
          {ROTULO_TIPO_UNIVERSIDADE[universidade.tipo]} · {formatarInteiro(universidade.totalCursos)} cursos
        </Texto>
      </View>
      <ChevronRight size={18} color={cores.cinza} />
    </Pressable>
  )
})

const estilos = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    padding: espacos.md - 4,
    borderRadius: raios.md,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  pressionado: { backgroundColor: cores.fundo },
  logo: { width: 40, height: 40, borderRadius: raios.sm },
  info: { flex: 1, gap: 2 },
})
