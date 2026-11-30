import { Check, Minus } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'
import { AvisoErro } from '@/components/ui/AvisoErro/AvisoErro'
import { Botao } from '@/components/ui/Botao/Botao'
import { Tag } from '@/components/ui/Tag/Tag'
import { Texto } from '@/components/ui/Texto/Texto'
import {
  planoGratuito,
  type Plano,
  type RecursoPlano,
  type RelacaoPlano,
  type SituacaoAssinatura,
} from '@/features/assinatura'
import { formatarDataExtenso, formatarMoeda } from '@/lib/utils'
import { cores, espacos, fontes, raios } from '@/theme/tokens'
import { ORDEM_RECURSOS, ROTULO_RECURSO } from '../conteudo'

type CartaoPlanoProps = {
  plano: Plano
  relacao: RelacaoPlano
  situacao: SituacaoAssinatura
  planoAtual?: Plano
  renovaEm?: string
  recursosNovos: RecursoPlano[]
  desabilitado?: boolean
  // A ação deste cartão está em andamento
  carregando?: boolean
  // Mensagem quando a ação deste cartão falhou
  erro?: string
  onEscolher: () => void
  onReativar: () => void
}

type Acao = {
  rotulo: string
  variante: 'primario' | 'contorno'
  onPress?: () => void
  nota: string
}

// Texto do botão e da nota conforme a relação do plano com o plano atual (mesma regra do web).
// Sem onPress, o botão fica desabilitado (ex.: "Plano ativo").
function montarAcao({ plano, relacao, situacao, planoAtual, renovaEm, onEscolher, onReativar }: CartaoPlanoProps): Acao {
  const diferenca = planoAtual ? Math.abs(plano.precoMensal - planoAtual.precoMensal) : 0
  const data = renovaEm ? formatarDataExtenso(renovaEm) : ''

  // Free: quem não assina já está nele; quem assina volta a ele cancelando (D-98 da API)
  if (planoGratuito(plano)) {
    if (relacao === 'atual') return { rotulo: 'Plano atual', variante: 'contorno', nota: 'Gratuito, sem cobrança' }
    return situacao === 'cancelamento-agendado'
      ? { rotulo: `A partir de ${data}`, variante: 'contorno', nota: 'Seu plano quando o acesso pago acabar' }
      : {
          rotulo: 'Voltar para o Free',
          variante: 'contorno',
          onPress: onEscolher,
          nota: `Cancela a assinatura; o acesso pago vai até ${data}`,
        }
  }

  switch (relacao) {
    case 'assinar':
      return {
        rotulo: `Assinar o ${plano.nome}`,
        variante: plano.selo ? 'primario' : 'contorno',
        onPress: onEscolher,
        nota: 'Cancele quando quiser',
      }
    case 'atual':
      return situacao === 'cancelamento-agendado'
        ? { rotulo: 'Reativar assinatura', variante: 'primario', onPress: onReativar, nota: `Acesso até ${data}` }
        : { rotulo: 'Plano atual', variante: 'contorno', nota: `Próxima cobrança em ${data}` }
    case 'upgrade':
      return {
        rotulo: `Fazer upgrade por ${formatarMoeda(plano.precoMensal)}`,
        variante: 'primario',
        onPress: onEscolher,
        nota: `Apenas ${formatarMoeda(diferenca)} a mais por mês`,
      }
    case 'downgrade':
      return {
        rotulo: `Mudar para o ${plano.nome}`,
        variante: 'contorno',
        onPress: onEscolher,
        nota: `Economize ${formatarMoeda(diferenca)} por mês`,
      }
  }
}

export function CartaoPlano(props: CartaoPlanoProps) {
  const { plano, relacao, recursosNovos, desabilitado, carregando, erro } = props
  const atual = relacao === 'atual'
  const gratuito = planoGratuito(plano)
  const acao = montarAcao(props)
  const destacado = Boolean(plano.selo) && !atual

  return (
    <View style={[estilos.cartao, (destacado || atual) && estilos.cartaoDestaque]}>
      {destacado ? (
        <View style={estilos.faixa}>
          <Texto variante="rotulo" cor="claro">
            {plano.selo}
          </Texto>
        </View>
      ) : null}

      <View style={estilos.corpo}>
        <View style={estilos.topo}>
          <View style={estilos.identificacao}>
            <Texto variante="titulo" style={estilos.nome}>
              {plano.nome}
            </Texto>
            {atual ? <Tag variante="assinante">Seu plano</Tag> : null}
          </View>
          {gratuito ? (
            <Texto variante="corpoForte" cor="destaque">
              Grátis
            </Texto>
          ) : (
            <Texto variante="numero">
              {formatarMoeda(plano.precoMensal)}
              <Texto variante="pequeno" cor="secundario">
                /mês
              </Texto>
            </Texto>
          )}
        </View>
        <Texto variante="pequeno" cor="secundario">
          {plano.descricao}
        </Texto>

        <View style={estilos.recursos} accessibilityLabel="Inclui">
          {ORDEM_RECURSOS.map((recurso) => {
            const incluido = plano.recursos.includes(recurso)
            const novo = recursosNovos.includes(recurso)

            return (
              <View
                key={recurso}
                style={estilos.recurso}
                accessibilityLabel={`${ROTULO_RECURSO[recurso]}${incluido ? '' : ', não incluso'}`}
              >
                <View style={[estilos.marcador, !incluido && estilos.marcadorAusente]}>
                  {incluido ? <Check size={12} color={cores.verde} /> : <Minus size={12} color={cores.cinza} />}
                </View>
                <Texto
                  variante="pequeno"
                  cor={incluido ? 'padrao' : 'secundario'}
                  style={[!incluido && estilos.ausente, novo && estilos.novo]}
                >
                  {ROTULO_RECURSO[recurso]}
                </Texto>
              </View>
            )
          })}
        </View>

        <Botao variante={acao.variante} disabled={!acao.onPress || desabilitado} carregando={carregando} onPress={acao.onPress}>
          {acao.rotulo}
        </Botao>
        {erro ? <AvisoErro mensagem={erro} /> : null}
        <Texto variante="pequeno" cor="secundario" centro>
          {acao.nota}
        </Texto>
      </View>
    </View>
  )
}

const estilos = StyleSheet.create({
  cartao: {
    borderRadius: raios.lg,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
    overflow: 'hidden',
  },
  cartaoDestaque: { borderColor: cores.verde },
  faixa: { backgroundColor: cores.verde, paddingHorizontal: espacos.md, paddingVertical: espacos.sm },
  corpo: { padding: espacos.md, gap: espacos.md - 4 },
  topo: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  identificacao: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  nome: { fontFamily: fontes.serif },
  recursos: {
    gap: espacos.sm,
    paddingTop: espacos.md - 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: cores.borda,
  },
  recurso: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  marcador: {
    width: 20,
    height: 20,
    borderRadius: raios.total,
    backgroundColor: cores.verdeSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marcadorAusente: { backgroundColor: cores.placeholder },
  ausente: { opacity: 0.7 },
  novo: { fontFamily: fontes.sansSemi },
})
