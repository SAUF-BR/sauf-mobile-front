import { Link } from 'expo-router'
import { ChevronRight } from 'lucide-react-native'
import { memo, type ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Card } from '@/components/ui/Card/Card'
import { Imagem } from '@/components/ui/Imagem/Imagem'
import { Tag } from '@/components/ui/Tag/Tag'
import { Texto } from '@/components/ui/Texto/Texto'
import { ROTAS } from '@/routes/paths'
import { cores, espacos } from '@/theme/tokens'
import type { Curso } from '../../types'
import { formatarDuracao, obterDestaqueCurso, ROTULO_GRAU, ROTULO_MODALIDADE } from '../../utils'

type CursoCardProps = {
  curso: Curso
  // Ação sobre a foto (ex.: o coração de favoritar)
  acao?: ReactNode
  // Selo no canto da foto (ex.: "84% parecido")
  selo?: string
}

// memo: o card aparece em listas virtualizadas (regra list-performance-item-memo)
export const CursoCard = memo(function CursoCard({ curso, acao, selo }: CursoCardProps) {
  const destaque = obterDestaqueCurso(curso)
  const universidades = `${curso.totalUniversidades} ${curso.totalUniversidades === 1 ? 'universidade' : 'universidades'}`

  return (
    <Card semPadding>
      <View>
        <Imagem
          src={curso.imagemUrl}
          descricao={`Foto do curso de ${curso.nome}`}
          rotuloPlaceholder="foto 16:9"
          style={estilos.imagem}
        />
        {acao ? <View style={estilos.acao}>{acao}</View> : null}
        {selo ? (
          <View style={estilos.selo}>
            <Texto variante="pequenoForte" cor="destaque">
              {selo}
            </Texto>
          </View>
        ) : null}
      </View>

      <View style={estilos.corpo}>
        <Texto variante="subtitulo">{curso.nome}</Texto>

        <View style={estilos.tags}>
          {curso.graus.map((grau) => (
            <Tag key={grau} variante="destaque">
              {ROTULO_GRAU[grau]}
            </Tag>
          ))}
          {curso.modalidades.map((modalidade) => (
            <Tag key={modalidade}>{ROTULO_MODALIDADE[modalidade]}</Tag>
          ))}
          <Tag>{formatarDuracao(curso.duracaoSemestresMin, curso.duracaoSemestresMax)}</Tag>
        </View>

        <View style={estilos.linhaInfo}>
          <View style={estilos.ponto} />
          <Texto variante="pequeno" cor="secundario">
            <Texto variante="pequenoForte">{universidades}</Texto> ofertam este curso
          </Texto>
        </View>

        <View style={estilos.rodape}>
          {destaque ? (
            <View>
              <Texto variante="rotulo" cor="secundario">
                {destaque.rotulo}
              </Texto>
              <Texto variante="numero">{destaque.valor}</Texto>
            </View>
          ) : (
            <View />
          )}
          <Link href={ROTAS.cursoDetalhe(curso.id)} asChild>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`Ver curso de ${curso.nome}`}
              style={estilos.link}
              hitSlop={espacos.sm}
            >
              <Texto variante="pequenoForte" cor="destaque">
                Ver curso
              </Texto>
              <ChevronRight size={16} color={cores.verde} />
            </Pressable>
          </Link>
        </View>
      </View>
    </Card>
  )
})

const estilos = StyleSheet.create({
  imagem: { aspectRatio: 16 / 9, width: '100%' },
  acao: { position: 'absolute', top: espacos.sm + 2, right: espacos.sm + 2 },
  selo: {
    position: 'absolute',
    top: espacos.sm + 2,
    right: espacos.sm + 2,
    backgroundColor: cores.superficie,
    borderRadius: 999,
    paddingHorizontal: espacos.sm + 2,
    paddingVertical: 3,
  },
  corpo: { padding: espacos.md, gap: espacos.sm + 2 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: espacos.xs + 2 },
  linhaInfo: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  ponto: { width: 6, height: 6, borderRadius: 3, backgroundColor: cores.verde },
  rodape: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: cores.borda,
    paddingTop: espacos.sm + 2,
  },
  link: { flexDirection: 'row', alignItems: 'center', gap: 2 },
})
