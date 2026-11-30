import { Link } from 'expo-router'
import { memo } from 'react'
import { StyleSheet, View } from 'react-native'
import { Botao } from '@/components/ui/Botao/Botao'
import { Card } from '@/components/ui/Card/Card'
import { Imagem } from '@/components/ui/Imagem/Imagem'
import { Tag } from '@/components/ui/Tag/Tag'
import { Texto } from '@/components/ui/Texto/Texto'
import { ROTULO_MODALIDADE } from '@/features/cursos'
import { BotaoFavorito } from '@/features/favoritos'
import { obterNomeCurto, ROTULO_TIPO_UNIVERSIDADE, type UniversidadeListagemApi } from '@/features/universidades'
import { formatarInteiro } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, raios } from '@/theme/tokens'

type CardUniversidadeProps = {
  universidade: UniversidadeListagemApi
  favorita: boolean
  onAlternarFavorita: (universidadeId: string) => void
}

export const CardUniversidade = memo(function CardUniversidade({ universidade, favorita, onAlternarFavorita }: CardUniversidadeProps) {
  const nomeCurto = obterNomeCurto(universidade)

  return (
    <Card style={estilos.card}>
      <View style={estilos.cabecalho}>
        <Imagem src={universidade.logoUrl} descricao={`Logo ${nomeCurto}`} rotuloPlaceholder="logo" style={estilos.logo} />
        <View style={estilos.nome}>
          <Texto variante="subtitulo">{nomeCurto}</Texto>
          <Texto variante="pequeno" cor="secundario">
            {ROTULO_TIPO_UNIVERSIDADE[universidade.tipo]} · {universidade.cidade}, {universidade.uf}
          </Texto>
        </View>
        <BotaoFavorito ativo={favorita} nomeItem={nomeCurto} onAlternar={() => onAlternarFavorita(universidade.id)} />
      </View>

      <View style={estilos.tags}>
        {universidade.notaMec !== null ? <Tag variante="assinante">{`Nota MEC ${universidade.notaMec}`}</Tag> : null}
        {universidade.modalidades.map((modalidade) => (
          <Tag key={modalidade} variante="destaque">
            {ROTULO_MODALIDADE[modalidade]}
          </Tag>
        ))}
      </View>

      <View style={estilos.rodape}>
        <View>
          <Texto variante="rotulo" cor="secundario">
            Cursos
          </Texto>
          <Texto variante="numero">{formatarInteiro(universidade.totalCursos)}</Texto>
        </View>
        <Link href={ROTAS.universidadeDetalhe(universidade.id)} asChild>
          <Botao tamanho="pequeno" larguraTotal={false}>
            Ver universidade
          </Botao>
        </Link>
      </View>
    </Card>
  )
})

const estilos = StyleSheet.create({
  card: { gap: espacos.md - 4 },
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: espacos.md - 4 },
  logo: { width: 44, height: 44, borderRadius: raios.md },
  nome: { flex: 1, gap: 2 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: espacos.xs + 2 },
  rodape: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: cores.borda,
    paddingTop: espacos.md - 4,
  },
})
