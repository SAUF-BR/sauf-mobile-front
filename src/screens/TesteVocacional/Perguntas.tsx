import { router, Stack, useLocalSearchParams } from 'expo-router'
import { ArrowLeft } from 'lucide-react-native'
import { type ComponentRef, useRef } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AvisoErro } from '@/components/ui/AvisoErro/AvisoErro'
import { BarraProgresso } from '@/components/ui/BarraProgresso/BarraProgresso'
import { Botao } from '@/components/ui/Botao/Botao'
import { Carregando } from '@/components/ui/Carregando/Carregando'
import { EstadoErro } from '@/components/ui/EstadoErro/EstadoErro'
import { Texto } from '@/components/ui/Texto/Texto'
import {
  contarRespondidas,
  estimarMinutosRestantes,
  obterNumeroParaContinuar,
  useFinalizarTeste,
  useProgressoTeste,
  useQuestionario,
  useSalvarResposta,
} from '@/features/testeVocacional'
import { ROTAS } from '@/routes/paths'
import { cores, espacos } from '@/theme/tokens'
import { GradeProgresso } from './components/GradeProgresso'
import { OpcaoResposta } from './components/OpcaoResposta'

export function Perguntas() {
  const { pergunta: parametro } = useLocalSearchParams<{ pergunta?: string }>()
  const rolagem = useRef<ComponentRef<typeof ScrollView>>(null)
  const questionario = useQuestionario()
  const progresso = useProgressoTeste()
  const salvarResposta = useSalvarResposta()
  const finalizarTeste = useFinalizarTeste()

  // Erro numa atualização em segundo plano não esconde o teste já na tela
  if (questionario.isLoadingError || progresso.isLoadingError) {
    const comErro = [questionario, progresso].filter((consulta) => consulta.isLoadingError)
    return (
      <EstadoErro
        titulo="Não foi possível carregar o teste"
        descricao={comErro[0]?.error?.message}
        onTentarDeNovo={() => comErro.forEach((consulta) => void consulta.refetch())}
        tentando={comErro.some((consulta) => consulta.isFetching)}
      />
    )
  }

  if (questionario.isPending || progresso.isPending) return <Carregando mensagem="Carregando o teste…" atraso />

  const perguntas = questionario.data
  const { respostas } = progresso.data
  const total = perguntas.length

  // A pergunta atual fica no parâmetro da rota (igual à URL do web); sem ele, continua de onde parou
  const numeroNaRota = Number(parametro)
  const numero =
    Number.isInteger(numeroNaRota) && numeroNaRota >= 1 && numeroNaRota <= total
      ? numeroNaRota
      : obterNumeroParaContinuar(perguntas, respostas)

  const pergunta = perguntas[numero - 1]
  if (!pergunta) return null

  const alternativaSelecionada = respostas[pergunta.id] ?? null
  const ultima = numero === total
  const podeConcluir = contarRespondidas(respostas) > 0 && !finalizarTeste.isPending

  function irPara(novoNumero: number) {
    router.setParams({ pergunta: String(novoNumero) })
    rolagem.current?.scrollTo({ y: 0, animated: false })
  }

  function selecionar(alternativaId: string) {
    if (pergunta) salvarResposta.mutate({ perguntaId: pergunta.id, alternativaId })
  }

  function concluir() {
    finalizarTeste.mutate(undefined, { onSuccess: () => router.replace(ROTAS.testeVocacionalResultado) })
  }

  function pular() {
    if (pergunta && !(pergunta.id in respostas)) salvarResposta.mutate({ perguntaId: pergunta.id, alternativaId: null })
    if (!ultima) irPara(numero + 1)
    else if (podeConcluir) concluir()
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <Pressable onPress={() => router.back()} style={estilos.sair} hitSlop={espacos.sm} accessibilityRole="button">
              <ArrowLeft size={18} color={cores.sobreEscuro} />
              <Texto variante="pequenoForte" cor="claro">
                Sair do teste
              </Texto>
            </Pressable>
          ),
          headerRight: () => (
            <Texto variante="pequenoForte" cor="claro">
              {numero} de {total}
              <Texto variante="pequeno" cor="claroSuave">
                {`  ≈${estimarMinutosRestantes(total - numero + 1)} min`}
              </Texto>
            </Texto>
          ),
        }}
      />
      <View style={estilos.barra}>
        <BarraProgresso progresso={numero / total} cor={cores.amarelo} corTrilho={cores.azulSecundario} />
      </View>

      <View style={estilos.raiz}>
        <ScrollView ref={rolagem} contentContainerStyle={estilos.conteudo}>
          <Texto variante="rotulo" cor="secundario">
            {pergunta.categoria}
          </Texto>
          <Texto variante="tituloTela" accessibilityRole="header">
            {pergunta.enunciado}
          </Texto>
          <Texto cor="secundario">{pergunta.instrucao}</Texto>

          <View style={estilos.opcoes} accessibilityRole="radiogroup">
            {pergunta.alternativas.map((alternativa) => (
              <OpcaoResposta
                key={alternativa.id}
                alternativa={alternativa}
                selecionada={alternativa.id === alternativaSelecionada}
                onSelecionar={selecionar}
              />
            ))}
          </View>

          {finalizarTeste.isError ? <AvisoErro mensagem={finalizarTeste.error.message} /> : null}

          <GradeProgresso perguntas={perguntas} numeroAtual={numero} respostas={respostas} />
        </ScrollView>

        <SafeAreaView edges={['bottom']} style={estilos.rodape}>
          <Botao
            disabled={ultima ? !podeConcluir : !alternativaSelecionada}
            carregando={finalizarTeste.isPending}
            textoCarregando="Calculando…"
            onPress={ultima ? concluir : () => irPara(numero + 1)}
          >
            {ultima ? 'Ver meu resultado' : 'Próxima →'}
          </Botao>
          <View style={estilos.linha}>
            <View style={estilos.flex}>
              <Botao variante="contorno" disabled={numero <= 1} onPress={() => irPara(numero - 1)}>
                ← Anterior
              </Botao>
            </View>
            <View style={estilos.flex}>
              <Botao variante="fantasma" onPress={pular}>
                Pular pergunta
              </Botao>
            </View>
          </View>
        </SafeAreaView>
      </View>
    </>
  )
}

const estilos = StyleSheet.create({
  sair: { flexDirection: 'row', alignItems: 'center', gap: espacos.xs },
  barra: { backgroundColor: cores.azulPrimario, paddingHorizontal: espacos.md, paddingBottom: espacos.md - 4 },
  raiz: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: espacos.md, gap: espacos.sm },
  opcoes: { gap: espacos.sm, marginVertical: espacos.sm },
  rodape: {
    padding: espacos.md,
    gap: espacos.sm,
    backgroundColor: cores.superficie,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: cores.borda,
  },
  linha: { flexDirection: 'row', gap: espacos.sm },
  flex: { flex: 1 },
})
