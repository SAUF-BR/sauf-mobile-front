import { router } from 'expo-router'
import { ChevronRight } from 'lucide-react-native'
import { memo } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { BarraProgresso } from '@/components/ui/BarraProgresso/BarraProgresso'
import { Botao } from '@/components/ui/Botao/Botao'
import { Card } from '@/components/ui/Card/Card'
import { Tag } from '@/components/ui/Tag/Tag'
import { Texto } from '@/components/ui/Texto/Texto'
import { NOME_AREA, type SimuladoResumo } from '@/features/simulados'
import { formatarData, formatarDuracao, formatarQuantidade } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, raios } from '@/theme/tokens'

type SimuladoCardProps = {
  simulado: SimuladoResumo
  // Os cards seguintes ao primeiro ficam compactos (toque abre a revisão), como no conceito
  compacto?: boolean
}

// Abre a configuração já preenchida com a mesma configuração deste simulado; sem tamanho
// pronto (personalizado), repete a mesma quantidade de cada área (D-97)
function refazer(simulado: SimuladoResumo) {
  const configuracao = {
    ...(simulado.tamanho ? { tamanho: simulado.tamanho } : { quantidades: simulado.questoesPorArea }),
    areas: simulado.areas,
    cronometrado: simulado.cronometrado,
    ...(simulado.segundosPorQuestao !== null && { segundosPorQuestao: simulado.segundosPorQuestao }),
  }
  router.push({ pathname: ROTAS.simuladosConfiguracao, params: { configuracao: JSON.stringify(configuracao) } })
}

export const SimuladoCard = memo(function SimuladoCard({ simulado, compacto = false }: SimuladoCardProps) {
  const concluido = simulado.status === 'concluido'
  const data = simulado.finalizadoEm ?? simulado.iniciadoEm
  const abrir = () =>
    router.push(concluido ? ROTAS.simuladosRevisao(simulado.id) : ROTAS.simuladosQuestoes(simulado.id))
  const meta = `${formatarData(data)} · ${formatarQuantidade(simulado.totalQuestoes, 'questão', 'questões')} · ${formatarDuracao(simulado.duracaoSegundos)}`

  const selo = (
    <View style={estilos.selo}>
      {concluido && simulado.porcentagemAcerto !== null ? (
        <>
          <Texto variante="corpoForte" cor="destaque">
            {Math.round(simulado.porcentagemAcerto)}%
          </Texto>
          <Texto variante="rotulo" cor="secundario">
            ACERTOS
          </Texto>
        </>
      ) : (
        <>
          <Texto variante="corpoForte">
            {simulado.respondidas}/{simulado.totalQuestoes}
          </Texto>
          <Texto variante="rotulo" cor="secundario">
            FEITAS
          </Texto>
        </>
      )}
    </View>
  )

  if (compacto) {
    return (
      <Pressable onPress={abrir} accessibilityRole="button">
        <Card style={estilos.compacto}>
          {selo}
          <View style={estilos.flex}>
            <Texto variante="corpoForte" numberOfLines={1}>
              {simulado.titulo}
            </Texto>
            <Texto variante="pequeno" cor="secundario">
              {meta}
            </Texto>
            <Texto variante="pequeno" cor="secundario">
              {concluido ? `${simulado.acertos} acertos · ${simulado.erros} erros` : 'Em andamento'}
            </Texto>
          </View>
          <ChevronRight size={18} color={cores.cinza} />
        </Card>
      </Pressable>
    )
  }

  return (
    <Card style={estilos.card}>
      <View style={estilos.topo}>
        {selo}
        <View style={estilos.flex}>
          <View style={estilos.titulo}>
            <Texto variante="corpoForte" style={estilos.flexEncolhe}>
              {simulado.titulo}
            </Texto>
            <Tag variante={concluido ? 'destaque' : 'assinante'}>{concluido ? 'Concluído' : 'Em andamento'}</Tag>
          </View>
          <Texto variante="pequeno" cor="secundario">
            {meta}
          </Texto>
        </View>
      </View>

      {concluido ? (
        <View style={estilos.numeros}>
          <View>
            <Texto variante="rotulo" cor="secundario">
              ACERTOS
            </Texto>
            <Texto variante="numero" cor="destaque">
              {simulado.acertos}
            </Texto>
          </View>
          <View>
            <Texto variante="rotulo" cor="secundario">
              ERROS
            </Texto>
            <Texto variante="numero" cor="erro">
              {simulado.erros}
            </Texto>
          </View>
        </View>
      ) : null}

      {simulado.porArea.length > 0 ? (
        <View style={estilos.categorias}>
          <Texto variante="rotulo" cor="secundario">
            POR CATEGORIA
          </Texto>
          {simulado.porArea.map((item) => {
            const pct = item.total > 0 ? Math.round((item.acertos / item.total) * 100) : 0
            return (
              <View key={item.area} style={estilos.categoria}>
                <View style={estilos.linha}>
                  <Texto variante="pequeno">{NOME_AREA[item.area]}</Texto>
                  <Texto variante="pequeno" cor="secundario">
                    {item.acertos}/{item.total}
                  </Texto>
                </View>
                <BarraProgresso progresso={pct / 100} cor={pct < 60 ? cores.amarelo : cores.verde} corTrilho={cores.placeholder} />
              </View>
            )
          })}
        </View>
      ) : null}

      <View style={estilos.acoes}>
        <View style={estilos.flex}>
          <Botao onPress={abrir}>{concluido ? 'Revisar questões' : 'Continuar'}</Botao>
        </View>
        {concluido ? (
          <View style={estilos.flex}>
            <Botao variante="contorno" onPress={() => refazer(simulado)}>
              Refazer
            </Botao>
          </View>
        ) : null}
      </View>
    </Card>
  )
})

const estilos = StyleSheet.create({
  card: { gap: espacos.md - 4 },
  compacto: { flexDirection: 'row', alignItems: 'center', gap: espacos.md - 4 },
  topo: { flexDirection: 'row', gap: espacos.md - 4 },
  selo: {
    width: 64,
    paddingVertical: espacos.sm,
    alignItems: 'center',
    borderRadius: raios.md,
    backgroundColor: cores.verdeSuave,
  },
  flex: { flex: 1 },
  flexEncolhe: { flexShrink: 1 },
  titulo: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: espacos.xs },
  numeros: { flexDirection: 'row', gap: espacos.lg },
  categorias: {
    gap: espacos.sm,
    paddingTop: espacos.md - 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: cores.borda,
  },
  categoria: { gap: espacos.xs },
  linha: { flexDirection: 'row', justifyContent: 'space-between' },
  acoes: { flexDirection: 'row', gap: espacos.sm },
})
