import { ScrollView, StyleSheet, View } from 'react-native'
import { Card } from '@/components/ui/Card/Card'
import { EstadoConsulta } from '@/components/ui/EstadoConsulta/EstadoConsulta'
import { Secao } from '@/components/ui/Secao/Secao'
import { Tag } from '@/components/ui/Tag/Tag'
import { Texto } from '@/components/ui/Texto/Texto'
import { CursoCard, formatarDuracao, useAreas, useCursos, type Curso } from '@/features/cursos'
import { formatarNumero } from '@/lib/utils'
import { cores, espacos } from '@/theme/tokens'

const LARGURA_CARD = 280

// Parecidos = mesma área de conhecimento, pela API (o web ainda usa mocks aqui)
export function CursosParecidos({ curso }: { curso: Curso }) {
  const areas = useAreas()
  const areaId = areas.data?.find((area) => area.nome === curso.area)?.id
  const consulta = useCursos({ area: areaId })

  if (areas.isSuccess && !areaId) {
    return <Texto cor="secundario">Ainda não há cursos parecidos disponíveis para comparação.</Texto>
  }

  return (
    <EstadoConsulta consultas={[consulta]} mensagemCarregando="Buscando cursos parecidos…" compacto>
      {([paginas]) => {
        const parecidos = paginas.pages
          .flatMap((pagina) => pagina.content)
          .filter((outro) => outro.id !== curso.id)
          .slice(0, 6)

        if (parecidos.length === 0) {
          return <Texto cor="secundario">Ainda não há cursos parecidos disponíveis para comparação.</Texto>
        }

        return (
          <View style={estilos.aba}>
            <View style={estilos.cabecalho}>
              <Texto variante="titulo">Cursos parecidos com {curso.nome}</Texto>
              <Texto variante="pequeno" cor="secundario">
                Cursos da mesma área ({curso.area}) para comparar duração e nota de corte.
              </Texto>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={LARGURA_CARD + espacos.md}
              decelerationRate="fast"
              contentContainerStyle={estilos.carrossel}
            >
              {parecidos.map((parecido) => (
                <View key={parecido.id} style={estilos.card}>
                  <CursoCard curso={parecido} />
                </View>
              ))}
            </ScrollView>

            <Secao titulo="O que muda entre eles">
              <Card semPadding>
                {[curso, ...parecidos].map((item, indice) => (
                  <View key={item.id} style={[estilos.linha, indice === 0 && estilos.atual, indice > 0 && estilos.divisor]}>
                    <View style={estilos.nome}>
                      <Texto variante="corpoForte">{item.nome}</Texto>
                      {indice === 0 ? <Tag variante="destaque">atual</Tag> : null}
                    </View>
                    <Comparacao rotulo="Duração" valor={formatarDuracao(item.duracaoSemestresMin, item.duracaoSemestresMax)} />
                    <Comparacao rotulo="Corte SISU" valor={item.notaCorteSisu !== null ? formatarNumero(item.notaCorteSisu) : '—'} />
                    <Comparacao rotulo="Universidades" valor={String(item.totalUniversidades)} />
                  </View>
                ))}
              </Card>
            </Secao>
          </View>
        )
      }}
    </EstadoConsulta>
  )
}

function Comparacao({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <View style={estilos.comparacao}>
      <Texto variante="pequeno" cor="secundario">
        {rotulo}
      </Texto>
      <Texto variante="pequenoForte">{valor}</Texto>
    </View>
  )
}

const estilos = StyleSheet.create({
  aba: { gap: espacos.lg },
  cabecalho: { gap: espacos.xs },
  carrossel: { gap: espacos.md, paddingRight: espacos.md },
  card: { width: LARGURA_CARD },
  linha: { padding: espacos.md, gap: espacos.xs },
  atual: { backgroundColor: cores.creme },
  divisor: { borderTopWidth: 1, borderTopColor: cores.borda },
  nome: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm, marginBottom: espacos.xs },
  comparacao: { flexDirection: 'row', justifyContent: 'space-between' },
})
