import { Redirect, router, useLocalSearchParams } from 'expo-router'
import { ChevronDown } from 'lucide-react-native'
import { type ComponentRef, useRef, useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { PieChart } from 'react-native-gifted-charts'
import { AvisoErro } from '@/components/ui/AvisoErro/AvisoErro'
import { Botao } from '@/components/ui/Botao/Botao'
import { Chip } from '@/components/ui/Chip/Chip'
import { EstadoConsulta } from '@/components/ui/EstadoConsulta/EstadoConsulta'
import { Texto } from '@/components/ui/Texto/Texto'
import {
  NOME_AREA,
  ORDEM_AREAS,
  type Area,
  type QuestaoRevisao,
  type RevisaoSimulado,
  useRefazerErros,
  useRevisao,
} from '@/features/simulados'
import { ErroApi } from '@/lib/api/erros'
import { escolherOpcao, formatarData, formatarDuracao, formatarQuantidade } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, fontes, raios } from '@/theme/tokens'
import { BarraQuestoes } from './components/BarraQuestoes'
import { QuestaoCard } from './components/QuestaoCard'

type FiltroStatus = 'todas' | 'acertos' | 'erros' | 'em_branco'

const POR_PAGINA = 6

const FILTRO: Record<Exclude<FiltroStatus, 'todas'>, (q: QuestaoRevisao) => boolean> = {
  acertos: (q) => q.resultado === 'acerto',
  erros: (q) => q.resultado === 'erro',
  em_branco: (q) => q.resultado === 'em_branco',
}

const OPCOES_FILTRO: { rotulo: string; tipo: FiltroStatus }[] = [
  { rotulo: 'Todas', tipo: 'todas' },
  { rotulo: 'Acertos', tipo: 'acertos' },
  { rotulo: 'Erros', tipo: 'erros' },
  { rotulo: 'Em branco', tipo: 'em_branco' },
]

// Quantas questões mostrar para que a de `indice` apareça (páginas inteiras)
const paginasAte = (indice: number) => Math.max(POR_PAGINA, Math.ceil((indice + 1) / POR_PAGINA) * POR_PAGINA)

export function Revisao() {
  const { simuladoId = '' } = useLocalSearchParams<{ simuladoId: string }>()
  const consulta = useRevisao(simuladoId)

  // Simulado ainda em andamento: não há revisão, volta para as questões
  if (consulta.error instanceof ErroApi && consulta.error.status === 409) {
    return <Redirect href={ROTAS.simuladosQuestoes(simuladoId)} />
  }

  return (
    <EstadoConsulta
      consultas={[consulta] as const}
      mensagemCarregando="Carregando a revisão…"
      tituloErro="Não foi possível carregar a revisão"
    >
      {([revisao]) => <ConteudoRevisao revisao={revisao} />}
    </EstadoConsulta>
  )
}

function Resumo({ revisao }: { revisao: RevisaoSimulado }) {
  const porcentagem = Math.round(revisao.porcentagemAcerto)
  const fatias = [
    { value: revisao.acertos, color: cores.verde },
    { value: revisao.erros, color: cores.erro },
    { value: revisao.emBranco, color: cores.placeholderListra },
  ]
  const linhas = [
    { rotulo: 'Acertos', valor: revisao.acertos, cor: cores.verde },
    { rotulo: 'Erros', valor: revisao.erros, cor: cores.erro },
    {
      rotulo: 'Em branco',
      valor: revisao.emBranco,
      cor: cores.textoSecundario,
    },
  ]

  return (
    <View style={estilos.resumo}>
      <View accessible accessibilityLabel={`${porcentagem}% de acertos`}>
        <PieChart
          data={fatias}
          donut
          radius={44}
          innerRadius={32}
          centerLabelComponent={() => <Texto style={estilos.porcentagem}>{porcentagem}%</Texto>}
        />
      </View>
      <View style={estilos.linhasResumo}>
        {linhas.map((linha) => (
          <View key={linha.rotulo} style={estilos.linhaResumo}>
            <Texto variante="pequeno" cor="secundario">
              {linha.rotulo}
            </Texto>
            <Texto style={[estilos.valorResumo, { color: linha.cor }]}>{linha.valor}</Texto>
          </View>
        ))}
      </View>
    </View>
  )
}

function ConteudoRevisao({ revisao }: { revisao: RevisaoSimulado }) {
  const refazer = useRefazerErros()
  const rolagem = useRef<ComponentRef<typeof ScrollView>>(null)
  // Posição de cada card dentro da lista e da lista dentro da rolagem, para o "ir para a questão"
  const posicoes = useRef(new Map<number, number>())
  const topoLista = useRef(0)
  // Questão para onde rolar assim que o card dela aparecer na tela
  const alvoRolagem = useRef<number | null>(null)

  const [visiveis, setVisiveis] = useState(POR_PAGINA)
  const [filtroStatus, setFiltroStatus] = useState<FiltroStatus>('todas')
  const [area, setArea] = useState<Area | 'todas'>('todas')
  const [questaoAtiva, setQuestaoAtiva] = useState<number | null>(null)

  const areasPresentes = ORDEM_AREAS.filter((id) => revisao.porArea.some((item) => item.area === id))
  const dasArea = revisao.questoes.filter((q) => area === 'todas' || q.area === area)

  // Uma passada só pela lista para contar todos os filtros
  const contagem: Record<FiltroStatus, number> = {
    todas: dasArea.length,
    acertos: 0,
    erros: 0,
    em_branco: 0,
  }
  for (const questao of dasArea) {
    if (questao.resultado === 'acerto') contagem.acertos++
    else if (questao.resultado === 'erro') contagem.erros++
    else contagem.em_branco++
  }

  const filtradas = filtroStatus === 'todas' ? dasArea : dasArea.filter(FILTRO[filtroStatus])
  const exibidas = filtradas.slice(0, visiveis)
  const restantes = filtradas.length - exibidas.length

  // Refazer leva as erradas e as em branco, escolhidas ou sem resposta (D-96)
  const paraRefazer = revisao.erros + revisao.emBranco

  function rolarAte(ordem: number) {
    const y = posicoes.current.get(ordem)
    if (y === undefined) return false
    rolagem.current?.scrollTo({
      y: Math.max(0, topoLista.current + y - espacos.lg),
      animated: true,
    })
    return true
  }

  function trocarFiltro(novo: FiltroStatus) {
    setFiltroStatus(novo)
    setVisiveis(POR_PAGINA)
  }

  function escolherArea() {
    escolherOpcao(
      'Categoria',
      [{ valor: 'todas' as const, rotulo: 'Todas' }, ...areasPresentes.map((id) => ({ valor: id, rotulo: NOME_AREA[id] }))],
      (nova) => {
        setArea(nova)
        setVisiveis(POR_PAGINA)
      },
    )
  }

  function limparFiltros() {
    setFiltroStatus('todas')
    setArea('todas')
    setVisiveis(POR_PAGINA)
  }

  function irParaQuestao(ordem: number) {
    const indiceNaLista = filtradas.findIndex((q) => q.ordem === ordem)
    setQuestaoAtiva(ordem)

    if (indiceNaLista === -1) {
      // Escondida pelos filtros: limpa os filtros e mostra a lista até ela
      setFiltroStatus('todas')
      setArea('todas')
      setVisiveis(paginasAte(revisao.questoes.findIndex((q) => q.ordem === ordem)))
      alvoRolagem.current = ordem
      return
    }

    if (indiceNaLista >= visiveis) {
      setVisiveis(paginasAte(indiceNaLista))
      alvoRolagem.current = ordem
      return
    }

    if (!rolarAte(ordem)) alvoRolagem.current = ordem
  }

  function registrarPosicao(ordem: number, y: number) {
    posicoes.current.set(ordem, y)
    if (alvoRolagem.current === ordem && rolarAte(ordem)) alvoRolagem.current = null
  }

  function refazerErros() {
    refazer.mutate(revisao.id, {
      onSuccess: (novo) => router.replace(ROTAS.simuladosQuestoes(novo.id)),
    })
  }

  const rotuloArea = area === 'todas' ? 'todas' : NOME_AREA[area]

  return (
    <ScrollView ref={rolagem} style={estilos.raiz} contentInsetAdjustmentBehavior="automatic">
      <View style={estilos.topo}>
        <Texto variante="tituloTela">{revisao.titulo}</Texto>
        <Texto variante="pequeno" cor="secundario">
          {`Concluído em ${formatarData(revisao.finalizadoEm)} · ${formatarQuantidade(revisao.totalQuestoes, 'questão', 'questões')} · ${formatarDuracao(revisao.duracaoSegundos)}`}
        </Texto>
        <Resumo revisao={revisao} />
      </View>

      <View style={estilos.filtros}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.chips}>
          {OPCOES_FILTRO.map((opcao) => (
            <Chip
              key={opcao.tipo}
              selecionado={filtroStatus === opcao.tipo}
              contador={contagem[opcao.tipo]}
              onPress={() => trocarFiltro(opcao.tipo)}
            >
              {opcao.rotulo}
            </Chip>
          ))}
        </ScrollView>

        <View style={estilos.acoes}>
          {areasPresentes.length > 1 && (
            <Chip iconeDireita={<ChevronDown size={14} color={cores.texto} />} onPress={escolherArea}>
              {`Categoria: ${rotuloArea}`}
            </Chip>
          )}
          <View style={estilos.botaoRefazer}>
            <Botao
              tamanho="pequeno"
              disabled={paraRefazer === 0}
              carregando={refazer.isPending}
              textoCarregando="Criando…"
              onPress={refazerErros}
              accessibilityHint="Cria um simulado novo com as questões erradas e as em branco"
            >
              {paraRefazer === 0 ? 'Você acertou todas' : `Refazer erros e em branco (${paraRefazer})`}
            </Botao>
          </View>
        </View>

        {refazer.isError && <AvisoErro mensagem={refazer.error.message} />}

        <BarraQuestoes questoes={revisao.questoes} ordemAtiva={questaoAtiva} onIrPara={irParaQuestao} />
      </View>

      <View style={estilos.lista} onLayout={(evento) => (topoLista.current = evento.nativeEvent.layout.y)}>
        {exibidas.length === 0 && (
          <View style={estilos.vazio}>
            <Texto cor="secundario" centro>
              Nenhuma questão com esses filtros.
            </Texto>
            <Botao variante="contorno" onPress={limparFiltros}>
              Limpar filtros
            </Botao>
          </View>
        )}

        {exibidas.map((questao) => (
          <View key={questao.ordem} onLayout={(evento) => registrarPosicao(questao.ordem, evento.nativeEvent.layout.y)}>
            <QuestaoCard questao={questao} ativa={questaoAtiva === questao.ordem} />
          </View>
        ))}

        {restantes > 0 && (
          <Botao variante="contorno" onPress={() => setVisiveis((atual) => atual + POR_PAGINA)}>
            {restantes === 1 ? 'Ver a outra questão' : `Ver as outras ${restantes} questões`}
          </Botao>
        )}
      </View>
    </ScrollView>
  )
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: cores.fundo },
  topo: {
    backgroundColor: cores.creme,
    padding: espacos.md,
    paddingBottom: espacos.lg,
    gap: espacos.sm,
  },
  resumo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.lg,
    marginTop: espacos.sm,
    padding: espacos.md,
    borderRadius: raios.lg,
    backgroundColor: cores.superficie,
  },
  porcentagem: {
    fontFamily: fontes.sansNegrito,
    fontSize: 18,
    color: cores.azulPrimario,
  },
  linhasResumo: { flex: 1, gap: espacos.sm },
  linhaResumo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  valorResumo: { fontFamily: fontes.sansNegrito, fontSize: 16 },
  filtros: {
    gap: espacos.md,
    paddingVertical: espacos.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  chips: { gap: espacos.sm, paddingHorizontal: espacos.md },
  acoes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.sm,
    paddingHorizontal: espacos.md,
  },
  botaoRefazer: { flex: 1 },
  lista: { gap: espacos.md, padding: espacos.md, paddingBottom: espacos.xl },
  vazio: { gap: espacos.md, paddingVertical: espacos.lg },
})
