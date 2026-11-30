import { router, useLocalSearchParams } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { EstadoConsulta } from '@/components/ui/EstadoConsulta/EstadoConsulta'
import { Tela } from '@/components/ui/Tela/Tela'
import { useRanking } from '@/features/simulados'
import { espacos } from '@/theme/tokens'
import { CabecalhoSimulados } from '../compartilhados/CabecalhoSimulados'
import { SeletorPeriodo } from '../compartilhados/SeletorPeriodo'
import { lerPeriodo } from '../compartilhados/conteudo'
import { PodioPeriodo } from './components/PodioPeriodo'
import { SuaColocacao } from './components/SuaColocacao'
import { posicoesPrivadas, tituloPodio } from './conteudo'

export function Ranking() {
  const parametros = useLocalSearchParams<{ periodo?: string }>()
  const periodo = lerPeriodo(parametros.periodo)
  const consulta = useRanking(periodo)

  return (
    <Tela semPadding atualizando={consulta.isRefetching} onAtualizar={() => void consulta.refetch()}>
      <CabecalhoSimulados abaAtiva="ranking" titulo="Ranking" descricao="Por tempo dedicado a simulados">
        <SeletorPeriodo valor={periodo} onMudar={(novo) => router.setParams({ periodo: novo })} />
      </CabecalhoSimulados>

      <View style={estilos.conteudo}>
        <EstadoConsulta
          consultas={[consulta] as const}
          mensagemCarregando="Carregando o ranking…"
          tituloErro="Não foi possível carregar o ranking"
        >
          {([dados]) => (
            <>
              <SuaColocacao dados={dados} />
              <PodioPeriodo
                titulo={tituloPodio(periodo, dados.janela.inicio)}
                totalParticipantes={dados.totalParticipantes}
                podio={dados.podio}
                privadas={posicoesPrivadas(dados)}
              />
            </>
          )}
        </EstadoConsulta>
      </View>
    </Tela>
  )
}

const estilos = StyleSheet.create({
  conteudo: { gap: espacos.md, padding: espacos.md, paddingBottom: espacos.xl },
})
