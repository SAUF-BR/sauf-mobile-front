import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { Botao } from '@/components/ui/Botao/Botao'
import { Card } from '@/components/ui/Card/Card'
import { Tag } from '@/components/ui/Tag/Tag'
import { Texto } from '@/components/ui/Texto/Texto'
import type { Assinatura, Plano } from '@/features/assinatura'
import { formatarDataExtenso, formatarMoeda } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos } from '@/theme/tokens'

type CartaoAssinaturaProps = {
  assinatura: Assinatura | null
  plano?: Plano
}

// Resumo do plano. Trocar de plano e cancelar ficam na tela de planos (igual ao web).
export function CartaoAssinatura({ assinatura, plano }: CartaoAssinaturaProps) {
  if (!assinatura || !plano) {
    return (
      <Card style={estilos.cartao}>
        <Texto variante="subtitulo">Plano Free</Texto>
        <Texto variante="pequeno" cor="secundario">
          Você está no plano Free. Assine o Basic para liberar os simulados do ENEM.
        </Texto>
        <Botao variante="contorno" onPress={() => router.push(ROTAS.planos)}>
          Ver planos
        </Botao>
      </Card>
    )
  }

  const cancelamentoAgendado = assinatura.status === 'cancelamento-agendado'

  return (
    <Card fundo="amarelo" style={estilos.cartao}>
      <View style={estilos.linha}>
        <Texto variante="subtitulo" style={estilos.flex}>
          Plano {plano.nome}
        </Texto>
        <Texto variante="corpoForte">
          {formatarMoeda(plano.precoMensal)}
          <Texto variante="pequeno" cor="secundario">
            /mês
          </Texto>
        </Texto>
      </View>
      <Texto variante="pequeno" cor="secundario">
        {plano.descricao}
      </Texto>
      <View style={estilos.detalhes}>
        <View style={estilos.linha}>
          <Texto variante="pequeno" cor="secundario" style={estilos.flex}>
            {cancelamentoAgendado ? 'Acesso até' : 'Renova em'}
          </Texto>
          <Texto variante="pequenoForte">{formatarDataExtenso(assinatura.renovaEm, { comAno: true })}</Texto>
        </View>
        <View style={estilos.linha}>
          <Texto variante="pequeno" cor="secundario" style={estilos.flex}>
            Situação
          </Texto>
          <Tag variante={cancelamentoAgendado ? 'neutro' : 'destaque'}>
            {cancelamentoAgendado ? 'Cancelamento agendado' : 'Ativa'}
          </Tag>
        </View>
      </View>
      <Botao onPress={() => router.push(ROTAS.planos)}>Gerenciar assinatura</Botao>
    </Card>
  )
}

const estilos = StyleSheet.create({
  cartao: { gap: espacos.sm },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  flex: { flex: 1 },
  detalhes: {
    gap: espacos.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: cores.borda,
    paddingTop: espacos.sm,
    marginBottom: espacos.xs,
  },
})
