import { router, useLocalSearchParams } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { EstadoConsulta } from '@/components/ui/EstadoConsulta/EstadoConsulta'
import { Tela } from '@/components/ui/Tela/Tela'
import { type DadosCronometro, useCronometroSimulados } from '@/features/simulados'
import { espacos } from '@/theme/tokens'
import { CabecalhoSimulados } from '../compartilhados/CabecalhoSimulados'
import { SeletorPeriodo } from '../compartilhados/SeletorPeriodo'
import { StatCard } from '../compartilhados/StatCard'
import {
  calcularVariacao,
  type Comparativo,
  formatarDias,
  formatarHoras,
  formatarMinutosSegundos,
  lerPeriodo,
  type Periodo,
  Periodos,
} from '../compartilhados/conteudo'
import { HorasPorSemana } from './components/HorasPorSemana'
import { QuadroOfensivas } from './components/QuadroOfensivas'
import { RitmoPorCategoria } from './components/RitmoPorCategoria'
import { TempoPorConfiguracao } from './components/TempoPorConfiguracao'
import { calcularMediaDiaria } from './conteudo'

function Painel({ dados, periodo }: { dados: DadosCronometro; periodo: Periodo }) {
  const rotuloAnterior = Periodos[periodo].rotuloAnterior
  const diasAtivos = dados.diasAtivos.atual
  const mediaDiaria = calcularMediaDiaria(dados)
  const textoAnterior = ({ anterior }: Comparativo, formatar: (valor: number) => string) =>
    anterior !== null ? `${rotuloAnterior}: ${formatar(anterior)}` : 'Sem dados do período anterior'

  return (
    <>
      <View style={estilos.estatisticas}>
        <StatCard
          colunas={2}
          rotulo="TEMPO TOTAL"
          valor={formatarHoras(dados.tempoTotal.atual)}
          variacao={calcularVariacao(dados.tempoTotal, formatarHoras)}
          detalhe={textoAnterior(dados.tempoTotal, formatarHoras)}
        />
        <StatCard
          colunas={2}
          rotulo="MÉDIA POR QUESTÃO"
          valor={formatarMinutosSegundos(dados.tempoMedioQuestao.atual)}
          variacao={calcularVariacao(dados.tempoMedioQuestao, formatarMinutosSegundos, true)}
          detalhe={textoAnterior(dados.tempoMedioQuestao, formatarMinutosSegundos)}
        />
        <StatCard
          colunas={2}
          rotulo="MÉDIA DIÁRIA"
          valor={formatarHoras(mediaDiaria.atual)}
          variacao={calcularVariacao(mediaDiaria, formatarHoras)}
          detalhe={diasAtivos === 1 ? '1 dia ativo' : `${diasAtivos} dias ativos`}
        />
        <StatCard
          colunas={2}
          rotulo="OFENSIVA ATUAL"
          valor={formatarDias(dados.ofensiva.atual)}
          complemento={dados.ofensiva.atual > 1 ? 'seguidos' : undefined}
          detalhe={`Seu recorde: ${formatarDias(dados.ofensiva.recorde)}`}
          destaque
        />
      </View>

      <QuadroOfensivas dias={dados.dias} />
      <TempoPorConfiguracao configuracoes={dados.porConfiguracao} />
      <HorasPorSemana semanas={dados.horasPorSemana} />
      <RitmoPorCategoria categorias={dados.ritmoPorCategoria} />
    </>
  )
}

export function Cronometro() {
  const parametros = useLocalSearchParams<{ periodo?: string }>()
  const periodo = lerPeriodo(parametros.periodo)
  const consulta = useCronometroSimulados(periodo)

  return (
    <Tela semPadding atualizando={consulta.isRefetching} onAtualizar={() => void consulta.refetch()}>
      <CabecalhoSimulados abaAtiva="cronometro" titulo="Cronômetro" descricao="Medido em cada simulado">
        <SeletorPeriodo valor={periodo} onMudar={(novo) => router.setParams({ periodo: novo })} />
      </CabecalhoSimulados>

      <View style={estilos.conteudo}>
        <EstadoConsulta
          consultas={[consulta] as const}
          mensagemCarregando="Carregando seus tempos…"
          tituloErro="Não foi possível carregar seus tempos"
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
})
