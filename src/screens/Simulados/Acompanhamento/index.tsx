import { router, useLocalSearchParams } from 'expo-router'
import { ChartNoAxesColumn } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'
import { Botao } from '@/components/ui/Botao/Botao'
import { Card } from '@/components/ui/Card/Card'
import { EstadoConsulta } from '@/components/ui/EstadoConsulta/EstadoConsulta'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import { type DadosAcompanhamento, useAcompanhamento } from '@/features/simulados'
import { formatarInteiro } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos } from '@/theme/tokens'
import { CabecalhoSimulados } from '../compartilhados/CabecalhoSimulados'
import { SeletorPeriodo } from '../compartilhados/SeletorPeriodo'
import { StatCard } from '../compartilhados/StatCard'
import { calcularVariacao, formatarPontos, formatarPorcentagem, lerPeriodo, type Periodo, Periodos } from '../compartilhados/conteudo'
import { AcertosCategoria } from './components/AcertosCategoria'
import { AcertosErrosCard } from './components/AcertosErrosCard'
import { ConstanciaCard } from './components/ConstanciaCard'
import { EvolucaoAproveitamento } from './components/EvolucaoAproveitamento'
import { OndeFocarCard } from './components/OndeFocarCard'

function Painel({ dados, periodo }: { dados: DadosAcompanhamento; periodo: Periodo }) {
  const { resumo } = dados
  const rotuloAnterior = Periodos[periodo].rotuloAnterior
  const textoAnterior = (anterior: number | null, formatar: (valor: number) => string) =>
    anterior === null ? `${rotuloAnterior}: sem simulados` : `${rotuloAnterior}: ${formatar(anterior)}`

  // Sem simulado concluído nem questão respondida, os números seriam todos zero
  if (resumo.simuladosConcluidos.atual === 0 && resumo.questoesRespondidas.atual === 0) {
    return (
      <Card style={estilos.vazio}>
        <ChartNoAxesColumn size={32} color={cores.verde} />
        <Texto variante="subtitulo" centro>
          Nenhum simulado no período
        </Texto>
        <Texto variante="pequeno" cor="secundario" centro>
          Conclua um simulado para ver aqui seu aproveitamento, onde focar e sua constância de estudo.
        </Texto>
        <Botao onPress={() => router.push(ROTAS.simuladosConfiguracao)}>Criar simulado</Botao>
      </Card>
    )
  }

  return (
    <>
      <View style={estilos.estatisticas}>
        <StatCard
          colunas={2}
          rotulo="APROVEITAMENTO"
          valor={resumo.aproveitamento.atual === null ? '—' : formatarPorcentagem(resumo.aproveitamento.atual)}
          variacao={calcularVariacao(resumo.aproveitamento, formatarPontos)}
          detalhe={textoAnterior(resumo.aproveitamento.anterior, formatarPorcentagem)}
        />
        <StatCard
          colunas={2}
          rotulo="QUESTÕES"
          valor={formatarInteiro(resumo.questoesRespondidas.atual)}
          variacao={calcularVariacao(resumo.questoesRespondidas, formatarInteiro)}
          detalhe={textoAnterior(resumo.questoesRespondidas.anterior, formatarInteiro)}
        />
        <StatCard
          colunas={2}
          rotulo="SIMULADOS"
          valor={formatarInteiro(resumo.simuladosConcluidos.atual)}
          variacao={calcularVariacao(resumo.simuladosConcluidos, formatarInteiro)}
          detalhe={textoAnterior(resumo.simuladosConcluidos.anterior, formatarInteiro)}
        />
        <StatCard
          colunas={2}
          rotulo="ACERTOS"
          valor={formatarInteiro(resumo.acertos.atual)}
          variacao={calcularVariacao(resumo.acertos, formatarInteiro)}
          detalhe={textoAnterior(resumo.acertos.anterior, formatarInteiro)}
        />
      </View>

      <EvolucaoAproveitamento simulados={dados.evolucao.simulados} mediaPlataforma={dados.evolucao.mediaPlataforma} />
      <AcertosErrosCard atual={dados.distribuicao.atual} anterior={dados.distribuicao.anterior} />
      <AcertosCategoria areas={dados.areas} />
      <OndeFocarCard focos={dados.focos} />
      <ConstanciaCard constancia={dados.constancia} periodo={periodo} />
    </>
  )
}

export function Acompanhamento() {
  // O período fica nos parâmetros da rota, como o ?periodo= do web
  const parametros = useLocalSearchParams<{ periodo?: string }>()
  const periodo = lerPeriodo(parametros.periodo)
  const consulta = useAcompanhamento(periodo)

  return (
    <Tela semPadding atualizando={consulta.isRefetching} onAtualizar={() => void consulta.refetch()}>
      <CabecalhoSimulados abaAtiva="acompanhamento" titulo="Meu acompanhamento" descricao="Sua evolução nos simulados">
        <SeletorPeriodo valor={periodo} onMudar={(novo) => router.setParams({ periodo: novo })} />
      </CabecalhoSimulados>

      <View style={estilos.conteudo}>
        <EstadoConsulta
          consultas={[consulta] as const}
          mensagemCarregando="Carregando seu acompanhamento…"
          tituloErro="Não foi possível carregar seu acompanhamento"
        >
          {([dados]) => <Painel dados={dados} periodo={periodo} />}
        </EstadoConsulta>
      </View>
    </Tela>
  )
}

const estilos = StyleSheet.create({
  conteudo: { gap: espacos.md, padding: espacos.md, paddingBottom: espacos.xl },
  estatisticas: { flexDirection: 'row', flexWrap: 'wrap', gap: espacos.sm },
  vazio: { alignItems: 'center', gap: espacos.sm, paddingVertical: espacos.lg },
})
