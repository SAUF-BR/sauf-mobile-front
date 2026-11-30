import { Alert, StyleSheet, View } from 'react-native'
import { Botao } from '@/components/ui/Botao/Botao'
import { CabecalhoTela } from '@/components/ui/CabecalhoTela/CabecalhoTela'
import { Card } from '@/components/ui/Card/Card'
import { EstadoConsulta } from '@/components/ui/EstadoConsulta/EstadoConsulta'
import { PedirLogin } from '@/components/ui/PedirLogin/PedirLogin'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import {
  compararPlano,
  obterSituacao,
  type Plano,
  planoGratuito,
  recursosNovos,
  useAssinaturaAtual,
  useCancelarAssinatura,
  usePlanos,
  useReativarAssinatura,
  useTrocarPlano,
} from '@/features/assinatura'
import { useUsuarioAtual } from '@/features/auth'
import { formatarDataExtenso } from '@/lib/utils'
import { espacos } from '@/theme/tokens'
import { CartaoPlano } from './components/CartaoPlano'
import { TEXTOS_CABECALHO } from './conteudo'

export function Planos() {
  const { data: usuario, isPending } = useUsuarioAtual()

  if (!isPending && !usuario) {
    return (
      <Tela>
        <PedirLogin
          titulo="Entre para escolher um plano"
          descricao="Buscar cursos, universidades e formas de ingresso é sempre gratuito. Os planos liberam simulados e as ferramentas de acompanhamento."
        />
      </Tela>
    )
  }

  return <GerenciarPlanos />
}

function GerenciarPlanos() {
  const consultaPlanos = usePlanos()
  const consultaAssinatura = useAssinaturaAtual()
  const trocarPlano = useTrocarPlano()
  const cancelar = useCancelarAssinatura()
  const reativar = useReativarAssinatura()
  const ocupado = trocarPlano.isPending || reativar.isPending || cancelar.isPending

  return (
    <Tela semPadding atualizando={consultaAssinatura.isRefetching} onAtualizar={() => void consultaAssinatura.refetch()}>
      {/* Até as duas consultas chegarem não dá para saber a situação; sem isso a tela
          "piscaria" como se a pessoa não tivesse assinatura */}
      <EstadoConsulta
        consultas={[consultaPlanos, consultaAssinatura] as const}
        mensagemCarregando="Carregando sua assinatura…"
        tituloErro="Não foi possível carregar os planos"
      >
        {([planos, assinatura]) => {
          const situacao = obterSituacao(assinatura)
          const planoAtual = planos.find((plano) => plano.id === assinatura?.plano)
          const planoFree = planos.find(planoGratuito)
          const textos = TEXTOS_CABECALHO[situacao === 'sem-assinatura' ? 'semAssinatura' : 'assinante']
          // Mais caro primeiro, como no conceito; o Free vai para o fim
          const ordenados = [...planos].sort((a, b) => b.precoMensal - a.precoMensal)

          // O erro aparece no cartão onde a pessoa tocou: o plano escolhido ou, para reativar, o atual
          function erroDoCartao(planoId: string) {
            if (trocarPlano.isError && trocarPlano.variables === planoId) return trocarPlano.error.message
            if (reativar.isError && planoId === planoAtual?.id) return reativar.error.message
            if (cancelar.isError && planoId === planoFree?.id) return cancelar.error.message
          }

          function carregandoNoCartao(planoId: string) {
            if (trocarPlano.isPending) return trocarPlano.variables === planoId
            if (reativar.isPending) return planoId === planoAtual?.id
            return cancelar.isPending && planoId === planoFree?.id
          }

          function confirmarCancelamento() {
            if (!assinatura || !planoAtual) return
            Alert.alert(
              'Cancelar assinatura?',
              `Você mantém o acesso ${planoAtual.nome} até ${formatarDataExtenso(assinatura.renovaEm)} e depois volta para o acesso gratuito, sem simulados.`,
              [
                { text: 'Manter assinatura', style: 'cancel' },
                { text: 'Sim, cancelar', style: 'destructive', onPress: () => cancelar.mutate() },
              ],
            )
          }

          // Voltar ao Free é cancelar o plano pago: o Free não se assina
          function escolher(plano: Plano) {
            if (planoGratuito(plano)) confirmarCancelamento()
            else trocarPlano.mutate(plano.id)
          }

          return (
            <>
              <CabecalhoTela titulo={textos.titulo} descricao={textos.descricao} />
              <View style={estilos.conteudo}>
                {ordenados.map((plano) => (
                  <CartaoPlano
                    key={plano.id}
                    plano={plano}
                    relacao={compararPlano(plano, planoAtual)}
                    situacao={situacao}
                    planoAtual={planoAtual}
                    renovaEm={assinatura?.renovaEm}
                    recursosNovos={recursosNovos(plano, planos)}
                    desabilitado={ocupado}
                    carregando={carregandoNoCartao(plano.id)}
                    erro={erroDoCartao(plano.id)}
                    onEscolher={() => escolher(plano)}
                    onReativar={() => reativar.mutate()}
                  />
                ))}

                <Card fundo="creme" style={estilos.gratuito}>
                  <Texto variante="subtitulo">Sempre gratuito</Texto>
                  <Texto variante="pequeno" cor="secundario">
                    Busca de cursos e universidades, notas de corte, formas de ingresso, calendário acadêmico, favoritos e
                    teste vocacional, sem assinatura.
                  </Texto>
                </Card>

                {situacao === 'ativa' && planoAtual ? (
                  <Botao variante="fantasma" disabled={ocupado} onPress={confirmarCancelamento}>
                    Cancelar assinatura
                  </Botao>
                ) : null}
              </View>
            </>
          )
        }}
      </EstadoConsulta>
    </Tela>
  )
}

const estilos = StyleSheet.create({
  conteudo: { padding: espacos.md, gap: espacos.md },
  gratuito: { gap: espacos.xs },
})
