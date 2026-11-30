import { Link } from 'expo-router'
import { memo } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Card } from '@/components/ui/Card/Card'
import { Tag } from '@/components/ui/Tag/Tag'
import { Texto } from '@/components/ui/Texto/Texto'
import {
  formatarDuracaoOferta,
  formatarLocal,
  ROTULO_GRAU_OFERTA,
  ROTULO_MODALIDADE,
  type OfertaCurso,
} from '@/features/cursos'
import { BotaoFavorito } from '@/features/favoritos'
import { formatarNumero } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, raios } from '@/theme/tokens'

type CardOfertaProps = {
  oferta: OfertaCurso
  favorita: boolean
  alternandoFavorita: boolean
  onAlternarFavorita: () => void
}

// Uma universidade que oferta o curso: sigla, local, turno e nota de corte da oferta
export const CardOferta = memo(function CardOferta({ oferta, favorita, alternandoFavorita, onAlternarFavorita }: CardOfertaProps) {
  const { universidade } = oferta
  const sigla = universidade.sigla ?? universidade.nome.slice(0, 4).toUpperCase()
  const turnos = [...new Set(oferta.opcoes.map((opcao) => opcao.turno).filter(Boolean))].join(', ')
  const detalhe = [
    universidade.tipo === 'publica' ? 'Pública' : universidade.tipo === 'privada' ? 'Privada' : null,
    formatarLocal(oferta),
    turnos,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <Card>
      <View style={estilos.cabecalho}>
        <View style={estilos.sigla}>
          <Texto variante="pequenoForte" cor="azul" numberOfLines={1} adjustsFontSizeToFit>
            {sigla}
          </Texto>
        </View>
        <Link href={ROTAS.universidadeDetalhe(universidade.id)} asChild>
          <Pressable style={estilos.identificacao} accessibilityRole="link">
            <Texto variante="corpoForte">{universidade.nome}</Texto>
            <Texto variante="pequeno" cor="secundario">
              {detalhe || 'Local não informado'}
            </Texto>
          </Pressable>
        </Link>
        <View style={estilos.nota}>
          <Texto variante="rotulo" cor="secundario">
            Sisu
          </Texto>
          <Texto variante="corpoForte">{oferta.notaCorteSisu !== null ? formatarNumero(oferta.notaCorteSisu) : '—'}</Texto>
        </View>
      </View>

      <View style={estilos.rodape}>
        <View style={estilos.tags}>
          {oferta.opcoes.slice(0, 2).map((opcao) => (
            <Tag key={`${opcao.grau}-${opcao.turno}`} variante="destaque">
              {ROTULO_GRAU_OFERTA[opcao.grau]}
            </Tag>
          ))}
          {oferta.modalidade ? <Tag>{ROTULO_MODALIDADE[oferta.modalidade]}</Tag> : null}
          {formatarDuracaoOferta(oferta) ? <Tag>{formatarDuracaoOferta(oferta)}</Tag> : null}
        </View>
        <BotaoFavorito
          ativo={favorita}
          nomeItem={[`${oferta.curso.nome} · ${sigla}`, oferta.cidade].filter(Boolean).join(', ')}
          disabled={alternandoFavorita}
          onAlternar={onAlternarFavorita}
        />
      </View>
    </Card>
  )
})

const estilos = StyleSheet.create({
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: espacos.md - 4 },
  sigla: {
    width: 44,
    height: 44,
    borderRadius: raios.md,
    backgroundColor: cores.creme,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  identificacao: { flex: 1, gap: 2 },
  nota: { alignItems: 'flex-end' },
  rodape: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espacos.sm },
  tags: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: espacos.xs + 2 },
})
