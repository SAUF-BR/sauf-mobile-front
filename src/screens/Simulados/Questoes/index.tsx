import { Image } from 'expo-image'
import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router'
import { type ComponentRef, memo, useEffect, useRef, useState } from 'react'
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AvisoErro } from '@/components/ui/AvisoErro/AvisoErro'
import { BarraProgresso } from '@/components/ui/BarraProgresso/BarraProgresso'
import { Botao } from '@/components/ui/Botao/Botao'
import { EstadoConsulta } from '@/components/ui/EstadoConsulta/EstadoConsulta'
import { Tag } from '@/components/ui/Tag/Tag'
import { Texto } from '@/components/ui/Texto/Texto'
import {
  ConteudoQuestao,
  etiquetaQuestao,
  type QuestaoSimulado,
  type ResponderQuestaoRequest,
  type SimuladoDetalhe,
  urlsDeImagens,
  useFinalizarSimulado,
  useResponderQuestao,
  useSimulado,
} from '@/features/simulados'
import { formatarCronometro } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, raios } from '@/theme/tokens'
import { GradeQuestoes } from './components/GradeQuestoes'
import { OpcaoAlternativa } from './components/OpcaoAlternativa'

const SEGUNDOS_ALERTA = 30

// 754 → "12:34" · 4510 → "1:15:10"
function formatarTotal(segundos: number) {
  if (segundos < 3600) return formatarCronometro(segundos)
  return `${Math.floor(segundos / 3600)}:${formatarCronometro(segundos % 3600)}`
}

// Baixa antes as imagens da questão para a troca não mostrar o carregamento
function preCarregarImagens(questao: QuestaoSimulado | undefined) {
  if (!questao) return
  const urls = [questao.textoBase, questao.comando, ...questao.alternativas.map((a) => a.texto)].flatMap(urlsDeImagens)
  if (urls.length > 0) void Image.prefetch(urls)
}

// Relógio lido só em handlers e no intervalo do cronômetro, nunca durante a renderização
const agoraEmMs = () => Date.now()

type Resposta = Pick<ResponderQuestaoRequest, 'alternativa' | 'situacao'>

type Falha = { mensagem: string; tentarDeNovo: () => void }

// Instante em que a questão atual foi aberta e o tempo que ela já tinha acumulado
type Visita = { ordem: number; inicio: number; base: number }

function respostaSalva(questao: QuestaoSimulado): Resposta {
  if (questao.situacao === 'respondida') return { situacao: 'respondida', alternativa: questao.alternativaMarcada }
  if (questao.situacao === 'em_branco') return { situacao: 'em_branco', alternativa: null }
  return { situacao: 'pendente', alternativa: null }
}

// Próxima questão pendente depois de `indice`, dando a volta no fim da lista
function proximaPendente(questoes: QuestaoSimulado[], indice: number) {
  for (let passo = 1; passo < questoes.length; passo++) {
    const candidata = (indice + passo) % questoes.length
    if (questoes[candidata]?.situacao === 'pendente') return candidata
  }
  return -1
}

function textoAviso(semResposta: number, total: number) {
  if (semResposta === 0) return `Você respondeu as ${total} questões.`
  if (semResposta === 1) return 'Uma questão ficará em branco.'
  return `${semResposta} questões ficarão em branco.`
}

const Enunciado = memo(function Enunciado({ questao }: { questao: QuestaoSimulado }) {
  return (
    <>
      {questao.textoBase ? <ConteudoQuestao texto={questao.textoBase} /> : null}
      <ConteudoQuestao texto={questao.comando} destaque />
    </>
  )
})

export function Questoes() {
  const { simuladoId = '' } = useLocalSearchParams<{ simuladoId: string }>()
  const consulta = useSimulado(simuladoId)

  return (
    <EstadoConsulta consultas={[consulta] as const} mensagemCarregando="Carregando o simulado…" tituloErro="Não foi possível carregar o simulado">
      {([simulado]) =>
        simulado.status === 'concluido' ? (
          <Redirect href={ROTAS.simuladosRevisao(simuladoId)} />
        ) : (
          <Execucao key={simulado.id} simulado={simulado} />
        )
      }
    </EstadoConsulta>
  )
}

function Execucao({ simulado }: { simulado: SimuladoDetalhe }) {
  const responder = useResponderQuestao(simulado.id)
  const finalizar = useFinalizarSimulado(simulado.id)
  const rolagem = useRef<ComponentRef<typeof ScrollView>>(null)

  const { questoes, cronometrado, totalQuestoes } = simulado
  const limite = simulado.segundosPorQuestao ?? 0

  const [visita, setVisita] = useState<Visita>(() => {
    const primeira = questoes[Math.max(0, questoes.findIndex((q) => q.situacao === 'pendente'))]
    return { ordem: primeira?.ordem ?? 1, inicio: agoraEmMs(), base: primeira?.tempoSegundos ?? 0 }
  })
  const [agora, setAgora] = useState(() => agoraEmMs())
  const [selecionada, setSelecionada] = useState<string | null>(
    () => questoes.find((q) => q.ordem === visita.ordem)?.alternativaMarcada ?? null,
  )
  const [falha, setFalha] = useState<Falha | null>(null)

  const indice = Math.max(0, questoes.findIndex((q) => q.ordem === visita.ordem))
  const atual = questoes[indice] as QuestaoSimulado
  const ehUltima = indice === questoes.length - 1
  const outrasPendentes = questoes.filter((q) => q.ordem !== atual.ordem && q.situacao === 'pendente')
  const modoFinalizar = ehUltima || outrasPendentes.length === 0
  const proximaIndice = proximaPendente(questoes, indice)

  const tempoTotal = visita.base + Math.max(0, Math.floor((agora - visita.inicio) / 1000))
  // O tempo por questão é só referência (D-95): passar dele não bloqueia nem marca a resposta
  const restante = limite - tempoTotal
  const passou = cronometrado && restante < 0
  const alerta = cronometrado && !passou && restante <= SEGUNDOS_ALERTA
  const tempoSimulado = questoes.reduce((soma, q) => soma + (q.ordem === atual.ordem ? tempoTotal : q.tempoSegundos), 0)
  const ocupado = responder.isPending || finalizar.isPending

  useEffect(() => {
    const intervalo = setInterval(() => setAgora(agoraEmMs()), 1000)
    return () => clearInterval(intervalo)
  }, [])

  useEffect(() => {
    preCarregarImagens(questoes[indice + 1])
    if (proximaIndice !== indice + 1) preCarregarImagens(questoes[proximaIndice])
  }, [questoes, indice, proximaIndice])

  function abrirQuestao(novoIndice: number) {
    const destino = questoes[novoIndice]
    if (!destino) return
    setVisita({ ordem: destino.ordem, inicio: agoraEmMs(), base: destino.tempoSegundos })
    setAgora(agoraEmMs())
    setSelecionada(destino.alternativaMarcada)
    setFalha(null)
    rolagem.current?.scrollTo({ y: 0, animated: false })
  }

  // Executa uma ação que fala com a API; se falhar, mantém tudo como está e oferece tentar de novo
  async function executar(acao: () => Promise<void>) {
    setFalha(null)
    try {
      await acao()
    } catch (erro) {
      setFalha({
        mensagem: erro instanceof Error ? erro.message : 'Não foi possível salvar.',
        tentarDeNovo: () => void executar(acao),
      })
    }
  }

  // Envia o tempo acumulado da questão atual junto com a resposta (a escolhida ou a que já estava salva)
  async function salvarAtual(forcada?: Resposta) {
    const resposta: Resposta =
      forcada ?? (selecionada ? { situacao: 'respondida', alternativa: selecionada } : respostaSalva(atual))
    const segundos = Math.floor((agoraEmMs() - visita.inicio) / 1000)
    const salva = respostaSalva(atual)
    const mudou = forcada !== undefined || resposta.situacao !== salva.situacao || resposta.alternativa !== salva.alternativa
    if (!mudou && segundos === 0) return

    await responder.mutateAsync({ ordem: atual.ordem, ...resposta, tempoSegundos: visita.base + segundos })
  }

  // `atualRespondida`: a resposta da questão atual acabou de ser salva e ainda não está em `questoes`
  function confirmarFinalizacao(atualRespondida: boolean) {
    const semResposta = questoes.filter((q) =>
      q.ordem === atual.ordem ? !atualRespondida : q.situacao !== 'respondida',
    ).length
    Alert.alert(
      'Finalizar simulado?',
      `${textoAviso(semResposta, totalQuestoes)} Depois de finalizar, não será possível alterar as respostas.`,
      [
        { text: 'Continuar respondendo', style: 'cancel' },
        {
          text: 'Finalizar',
          onPress: () =>
            void executar(async () => {
              await finalizar.mutateAsync()
              router.replace(ROTAS.simuladosRevisao(simulado.id))
            }),
        },
      ],
    )
  }

  const irPara = (destino: number) => {
    if (destino === indice || destino < 0 || destino >= questoes.length) return
    void executar(async () => {
      await salvarAtual()
      abrirQuestao(destino)
    })
  }

  const responderEAvancar = () =>
    void executar(async () => {
      if (modoFinalizar) {
        await salvarAtual(selecionada ? { situacao: 'respondida', alternativa: selecionada } : undefined)
        confirmarFinalizacao(selecionada !== null)
        return
      }
      await salvarAtual({ situacao: 'respondida', alternativa: selecionada })
      abrirQuestao(proximaIndice)
    })

  const deixarEmBranco = () =>
    void executar(async () => {
      await salvarAtual({ situacao: 'em_branco', alternativa: null })
      if (modoFinalizar) confirmarFinalizacao(false)
      else abrirQuestao(proximaIndice)
    })

  const pedirFinalizar = () =>
    void executar(async () => {
      await salvarAtual()
      confirmarFinalizacao(selecionada !== null || atual.situacao === 'respondida')
    })

  const salvarESair = () =>
    void executar(async () => {
      await salvarAtual()
      router.back()
    })

  const respondidas = questoes.filter((q) => q.situacao === 'respondida').length
  const emBranco = questoes.filter((q) => q.situacao === 'em_branco').length
  const concluidas = respondidas + emBranco

  let tempo = formatarCronometro(tempoTotal)
  let rotuloTempo = 'nesta questão'
  if (passou) {
    tempo = `+${formatarCronometro(-restante)}`
    rotuloTempo = 'além da referência'
  } else if (cronometrado) {
    tempo = formatarCronometro(restante)
    rotuloTempo = 'restantes'
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: () => (
            <View>
              <Texto variante="corpoForte" cor="claro" numberOfLines={1}>
                {simulado.titulo}
              </Texto>
              <Texto variante="pequeno" cor="claroSuave">
                Total {formatarTotal(tempoSimulado)}
              </Texto>
            </View>
          ),
          headerRight: () => (
            <View
              style={[estilos.relogio, alerta && estilos.relogioAlerta, passou && estilos.relogioPassou]}
              accessibilityLabel={`${tempo} ${rotuloTempo}`}
              accessibilityLiveRegion={alerta || passou ? 'polite' : 'none'}
            >
              <View style={[estilos.pontoRelogio, passou && estilos.pontoPassou]} />
              <Texto variante="pequenoForte" cor="claro">
                {tempo}
              </Texto>
            </View>
          ),
        }}
      />

      <View style={estilos.faixa}>
        <View style={estilos.acoesTopo}>
          <Pressable style={estilos.botaoTopo} onPress={salvarESair} disabled={ocupado} accessibilityRole="button">
            <Texto variante="pequenoForte" cor="claro">
              Salvar e sair
            </Texto>
          </Pressable>
          <Pressable style={estilos.botaoTopo} onPress={pedirFinalizar} disabled={ocupado} accessibilityRole="button">
            <Texto variante="pequenoForte" cor="claro">
              Finalizar
            </Texto>
          </Pressable>
        </View>
      </View>

      <View style={estilos.raiz}>
        <ScrollView ref={rolagem} contentContainerStyle={estilos.rolagem}>
          <View style={estilos.progresso}>
            <View style={estilos.linha}>
              <Texto variante="corpoForte" style={estilos.flex}>
                Questão {indice + 1} de {totalQuestoes}
              </Texto>
              <Texto variante="pequeno" cor="secundario">
                {respondidas} respondidas · {emBranco} em branco
              </Texto>
            </View>
            <BarraProgresso progresso={concluidas / totalQuestoes} cor={cores.verde} corTrilho={cores.borda} />
            <GradeQuestoes questoes={questoes} ordemAtual={atual.ordem} desabilitada={ocupado} onIrPara={irPara} />
          </View>

          <View style={estilos.questao}>
            <View style={estilos.tags}>
              <Tag variante="destaque">{etiquetaQuestao(atual.area, atual.ano)}</Tag>
            </View>

            <Enunciado questao={atual} />

            <View style={estilos.opcoes} accessibilityRole="radiogroup">
              {atual.alternativas.map((alternativa) => (
                <OpcaoAlternativa
                  key={alternativa.rotulo}
                  letra={alternativa.rotulo}
                  texto={alternativa.texto}
                  selecionada={selecionada === alternativa.rotulo}
                  desabilitada={ocupado}
                  onSelecionar={setSelecionada}
                />
              ))}
            </View>

            {falha ? (
              <View style={estilos.falha}>
                <AvisoErro mensagem={`${falha.mensagem} Sua resposta continua marcada.`} />
                <Botao variante="contorno" tamanho="pequeno" onPress={falha.tentarDeNovo}>
                  Tentar de novo
                </Botao>
              </View>
            ) : null}

            <View style={estilos.nota}>
              <View style={estilos.pontoNota} />
              <Texto variante="pequeno" cor="secundario">
                Você pode voltar em qualquer questão antes de finalizar.
              </Texto>
            </View>
          </View>
        </ScrollView>

        {/* Barra presa no rodapé: avançar, anterior e em branco sempre à mão */}
        <SafeAreaView edges={['bottom']} style={estilos.rodape}>
          <Botao
            onPress={responderEAvancar}
            disabled={!selecionada && !modoFinalizar}
            carregando={ocupado}
          >
            {modoFinalizar ? 'Finalizar simulado' : 'Responder e avançar →'}
          </Botao>
          <View style={estilos.linha}>
            <View style={estilos.flex}>
              <Botao variante="contorno" onPress={() => irPara(indice - 1)} disabled={indice === 0 || ocupado}>
                ← Anterior
              </Botao>
            </View>
            <View style={estilos.flex}>
              <Botao variante="contorno" onPress={deixarEmBranco} disabled={ocupado}>
                Deixar em branco
              </Botao>
            </View>
          </View>
        </SafeAreaView>
      </View>
    </>
  )
}

const estilos = StyleSheet.create({
  relogio: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.xs + 2,
    paddingHorizontal: espacos.md - 4,
    paddingVertical: espacos.xs + 2,
    borderRadius: raios.total,
    backgroundColor: cores.azulSecundario,
  },
  relogioAlerta: { backgroundColor: cores.amareloEscuro },
  relogioPassou: { backgroundColor: cores.erro },
  pontoRelogio: { width: 8, height: 8, borderRadius: 4, backgroundColor: cores.amarelo },
  pontoPassou: { backgroundColor: cores.sobreEscuro },
  faixa: { backgroundColor: cores.azulPrimario, paddingHorizontal: espacos.md, paddingBottom: espacos.md - 4 },
  acoesTopo: { flexDirection: 'row', gap: espacos.sm },
  botaoTopo: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: espacos.sm + 2,
    borderRadius: raios.md,
    backgroundColor: cores.azulSecundario,
  },
  raiz: { flex: 1, backgroundColor: cores.superficie },
  rolagem: { paddingBottom: espacos.lg },
  progresso: { gap: espacos.sm, padding: espacos.md, backgroundColor: cores.creme },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  flex: { flex: 1 },
  questao: { padding: espacos.md, gap: espacos.sm },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: espacos.xs },
  opcoes: { gap: espacos.sm, marginTop: espacos.sm },
  falha: { gap: espacos.sm },
  nota: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm, marginTop: espacos.sm },
  pontoNota: { width: 6, height: 6, borderRadius: 3, backgroundColor: cores.verdeMedio },
  rodape: {
    padding: espacos.md,
    gap: espacos.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: cores.borda,
    backgroundColor: cores.superficie,
  },
})
