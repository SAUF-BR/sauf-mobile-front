import { zodResolver } from '@hookform/resolvers/zod'
import { router, useLocalSearchParams } from 'expo-router'
import { Check, Pencil, Plus, RotateCcw } from 'lucide-react-native'
import { type ReactNode, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Pressable, StyleSheet, View } from 'react-native'
import { AvisoErro } from '@/components/ui/AvisoErro/AvisoErro'
import { Botao } from '@/components/ui/Botao/Botao'
import { CabecalhoTela } from '@/components/ui/CabecalhoTela/CabecalhoTela'
import { Card } from '@/components/ui/Card/Card'
import { Chip } from '@/components/ui/Chip/Chip'
import { EstadoConsulta } from '@/components/ui/EstadoConsulta/EstadoConsulta'
import { Tag } from '@/components/ui/Tag/Tag'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import {
  type Area,
  type CriarSimuladoRequest,
  NOME_AREA,
  type OpcoesSimulado,
  ORDEM_AREAS,
  type Tamanho,
  useCriarSimulado,
  useOpcoesSimulado,
} from '@/features/simulados'
import { formatarDuracao, formatarInteiro, formatarTempoPorQuestao } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, raios } from '@/theme/tokens'
import { JanelaCategorias } from './components/JanelaCategorias'
import { JanelaTamanho } from './components/JanelaTamanho'
import { TamanhoCard, type TamanhoOpcao } from './components/TamanhoCard'
import { dividir, maximoComAreas, type Quantidades, somar } from './distribuicao'
import { camposConfiguracao, type ConfiguracaoSimulado as Configuracao, schemaConfiguracao } from './schema'

const TEXTO_TAMANHO: Record<Tamanho, { titulo: string; subtexto: string; sugerida?: boolean }> = {
  rapida: { titulo: 'Rápida', subtexto: 'Boa para treinar uma área só.' },
  media: { titulo: 'Média', subtexto: 'Equilibra tempo e variedade de conteúdo.', sugerida: true },
  longa: { titulo: 'Longa', subtexto: 'Mais próxima do ritmo da prova real.' },
}

const VESTIBULARES_EM_BREVE = ['UEM', 'UTFPR', 'UEL', 'Misturar todos']

// cronometrado=true é o regressivo e false o crescente (D-95); o tempo nunca bloqueia a resposta
const MODOS_CRONOMETRO = [
  {
    cronometrado: true,
    titulo: 'Regressivo',
    texto: 'Conta para baixo a partir de um tempo de referência por questão. Quando zera, segue contando o tempo extra.',
  },
  { cronometrado: false, titulo: 'Crescente', texto: 'Conta o tempo que você passa em cada questão, sem referência.' },
]

// Selos das opções de tempo por questão
const SELO_TEMPO: Record<number, string> = { 150: 'sugerido', 180: 'ritmo do ENEM' }

// 1500 → "25 minutos" · 4500 → "1h15"
function descreverTempo(segundos: number) {
  const minutos = Math.round(segundos / 60)
  return minutos < 60 ? `${minutos} minutos` : formatarDuracao(segundos)
}

// Configuração vinda de outra tela (ex.: "Refazer" um simulado anterior), em JSON no parâmetro da rota
function lerConfiguracaoInicial(valor: string | undefined): Partial<Configuracao> {
  if (!valor) return {}
  try {
    const resultado = camposConfiguracao
      .omit({ banca: true })
      .partial({ segundosPorQuestao: true, tamanho: true, quantidade: true, quantidades: true })
      .safeParse(JSON.parse(valor))
    return resultado.success ? resultado.data : {}
  } catch {
    return {}
  }
}

// ?area=cn (vindo do "Onde focar agora") já deixa só essa área marcada
function lerArea(valor: string | undefined): Partial<Configuracao> {
  const area = ORDEM_AREAS.find((id) => id === valor)
  return area ? { areas: [area] } : {}
}

export function ConfiguracaoSimulado() {
  const consulta = useOpcoesSimulado()

  return (
    <Tela semPadding>
      <CabecalhoTela
        titulo="Configurar seu simulado"
        descricao="Escolha o tamanho, o vestibular e as categorias. Você pode sair e continuar depois."
      />
      <EstadoConsulta
        consultas={[consulta] as const}
        mensagemCarregando="Carregando as opções…"
        tituloErro="Não foi possível carregar as opções do simulado"
      >
        {([opcoes]) => <Formulario opcoes={opcoes} />}
      </EstadoConsulta>
    </Tela>
  )
}

function Formulario({ opcoes }: { opcoes: OpcoesSimulado }) {
  const criar = useCriarSimulado()
  const parametros = useLocalSearchParams<{ configuracao?: string; area?: string }>()

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<Configuracao>({
    resolver: zodResolver(schemaConfiguracao),
    defaultValues: {
      tamanho: 'media',
      quantidade: null,
      quantidades: null,
      banca: 'enem',
      areas: [...ORDEM_AREAS],
      cronometrado: true,
      segundosPorQuestao: opcoes.segundosPorQuestao,
      ...lerConfiguracaoInicial(parametros.configuracao),
      ...lerArea(parametros.area),
    },
  })

  const [janela, setJanela] = useState<'tamanho' | 'categorias' | null>(null)
  const tamanho = useWatch({ control, name: 'tamanho' })
  const quantidade = useWatch({ control, name: 'quantidade' })
  const quantidades = useWatch({ control, name: 'quantidades' })
  const areasSel = useWatch({ control, name: 'areas' })
  const cronometrado = useWatch({ control, name: 'cronometrado' })
  const segundosPorQuestao = useWatch({ control, name: 'segundosPorQuestao' })
  // Sem cronômetro, a estimativa usa o tempo sugerido
  const segundosEstimados = cronometrado ? segundosPorQuestao : opcoes.segundosPorQuestao
  const temposPorQuestao = opcoes.temposPorQuestao.includes(segundosPorQuestao)
    ? opcoes.temposPorQuestao
    : [...opcoes.temposPorQuestao, segundosPorQuestao].sort((a, b) => a - b)

  const tamanhos: TamanhoOpcao[] = opcoes.tamanhos.map((t) => ({
    id: t.id,
    questoes: t.questoes,
    ...TEXTO_TAMANHO[t.id],
    descricaoTempo: `Cerca de ${descreverTempo(t.questoes * segundosEstimados)}.`,
  }))

  const areas = ORDEM_AREAS.flatMap((id) => opcoes.areas.find((a) => a.id === id) ?? [])
  const tamanhoAtual = tamanhos.find((t) => t.id === tamanho)
  const disponiveis = Object.fromEntries(areas.map((a) => [a.id, a.questoesDisponiveis])) as Record<Area, number>
  const limiteQuestoes = opcoes.maximoQuestoes ?? 100

  // Total do simulado: soma por categoria > tamanho personalizado > tamanho pronto (D-97)
  const totalQuestoes = quantidades ? somar(quantidades) : (quantidade ?? tamanhoAtual?.questoes ?? 0)
  const maximoTamanho = maximoComAreas(areasSel, disponiveis, limiteQuestoes)
  // O tamanho personalizado precisa caber nas categorias marcadas (sem repetir questão)
  const erroTamanho =
    !quantidades && quantidade !== null && areasSel.length > 0 && quantidade > maximoTamanho
      ? `Com as categorias marcadas, o máximo é ${maximoTamanho} questões. Diminua o tamanho ou marque mais categorias.`
      : null
  const distribuicao = ORDEM_AREAS.filter((id) => (quantidades?.[id] ?? 0) > 0).map(
    (id) => `${NOME_AREA[id]} ${quantidades?.[id]}`,
  )
  const descreverQuestoes = (n: number) => descreverTempo(n * segundosEstimados)
  const todasMarcadas = areas.length > 0 && areasSel.length === areas.length
  const nomesAreas = areas.filter((a) => areasSel.includes(a.id)).map((a) => NOME_AREA[a.id])
  const plural = (n: number) => (n === 1 ? 'questão' : 'questões')

  const alternarArea = (id: Area) => {
    const novas = areasSel.includes(id) ? areasSel.filter((a) => a !== id) : [...areasSel, id]
    setValue('areas', novas, { shouldValidate: true })
  }

  const enviar = handleSubmit((dados) => {
    if (erroTamanho) return
    const comum = {
      banca: dados.banca,
      cronometrado: dados.cronometrado,
      segundosPorQuestao: dados.cronometrado ? dados.segundosPorQuestao : null,
    }
    let pedido: CriarSimuladoRequest
    if (dados.quantidades) pedido = { ...comum, quantidades: dados.quantidades }
    else if (dados.quantidade !== null) pedido = { ...comum, quantidade: dados.quantidade, areas: dados.areas }
    else pedido = { ...comum, tamanho: dados.tamanho, areas: dados.areas }
    // replace: voltar da prova leva à lista de simulados, não a esta configuração
    criar.mutate(pedido, { onSuccess: (simulado) => router.replace(ROTAS.simuladosQuestoes(simulado.id)) })
  })

  const resumo = [
    {
      rotulo: 'Tamanho',
      valor: quantidades
        ? `${totalQuestoes} questões (soma das categorias)`
        : quantidade !== null
          ? `Personalizado · ${quantidade} ${plural(quantidade)}`
          : `${tamanhoAtual?.titulo} · ${tamanhoAtual?.questoes} questões`,
    },
    { rotulo: 'Vestibular', valor: opcoes.bancas[0]?.nome ?? 'ENEM' },
    {
      rotulo: 'Categorias',
      valor: quantidades ? distribuicao.join(', ') : nomesAreas.length > 0 ? nomesAreas.join(', ') : 'Nenhuma selecionada',
    },
    { rotulo: 'Tempo estimado', valor: totalQuestoes > 0 ? descreverQuestoes(totalQuestoes) : '—' },
    {
      rotulo: 'Cronômetro',
      valor: cronometrado ? `Regressivo · ${formatarTempoPorQuestao(segundosPorQuestao)} por questão` : 'Crescente',
    },
  ]

  return (
    <View style={estilos.conteudo}>
      <Bloco titulo="1 · TAMANHO DO SIMULADO" extra={<Tag variante="neutro">obrigatório</Tag>}>
        {quantidades ? (
          <Texto variante="pequeno" cor="secundario">
            O tamanho vem da distribuição por categoria: {totalQuestoes} {plural(totalQuestoes)}.
          </Texto>
        ) : null}
        {tamanhos.map((opcao) => (
          <TamanhoCard
            key={opcao.id}
            opcao={opcao}
            desabilitado={quantidades !== null}
            selecionado={!quantidades && quantidade === null && tamanho === opcao.id}
            onSelecionar={() => {
              setValue('tamanho', opcao.id)
              setValue('quantidade', null)
            }}
          />
        ))}
        {!quantidades ? (
          quantidade !== null ? (
            <Personalizado
              titulo={`${quantidade} ${plural(quantidade)}`}
              descricao={`Cerca de ${descreverQuestoes(quantidade)}, divididas entre as categorias marcadas.`}
              onEditar={() => setJanela('tamanho')}
              rotuloVoltar="Usar tamanhos prontos"
              onVoltar={() => setValue('quantidade', null)}
            />
          ) : (
            <BotaoPersonalizar rotulo="Personalizar tamanho" onPress={() => setJanela('tamanho')} />
          )
        ) : null}
        {erroTamanho ? <AvisoErro mensagem={erroTamanho} /> : null}
      </Bloco>

      <Bloco titulo="2 · VESTIBULAR">
        <View style={estilos.pilulas}>
          {opcoes.bancas.map((banca) => (
            <Chip key={banca.id} selecionado>
              {banca.nome}
            </Chip>
          ))}
          {VESTIBULARES_EM_BREVE.map((nome) => (
            <Chip key={nome} desabilitado>
              {`${nome} · em breve`}
            </Chip>
          ))}
        </View>
      </Bloco>

      <Bloco
        titulo="3 · CATEGORIAS"
        extra={
          !quantidades ? (
            <Pressable
              onPress={() => setValue('areas', todasMarcadas ? [] : areas.map((a) => a.id), { shouldValidate: true })}
              hitSlop={espacos.sm}
            >
              <Texto variante="pequenoForte" cor="destaque">
                {todasMarcadas ? 'Desmarcar todas' : 'Selecionar todas'}
              </Texto>
            </Pressable>
          ) : undefined
        }
      >
        {quantidades ? (
          <Personalizado
            titulo={distribuicao.join(' · ')}
            descricao={`${totalQuestoes} ${plural(totalQuestoes)} no total, cerca de ${descreverQuestoes(totalQuestoes)}.`}
            onEditar={() => setJanela('categorias')}
            rotuloVoltar="Voltar a marcar categorias"
            onVoltar={() => {
              setValue('areas', ORDEM_AREAS.filter((id) => (quantidades[id] ?? 0) > 0))
              setValue('quantidades', null)
            }}
          />
        ) : (
          <>
            <View style={estilos.categorias}>
              {areas.map((area) => {
                const marcada = areasSel.includes(area.id)
                const semQuestoes = area.questoesDisponiveis === 0
                return (
                  <Pressable
                    key={area.id}
                    onPress={() => alternarArea(area.id)}
                    disabled={semQuestoes}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: marcada, disabled: semQuestoes }}
                    style={[estilos.categoria, marcada && estilos.categoriaMarcada, semQuestoes && estilos.apagado]}
                  >
                    <View style={[estilos.marca, marcada && estilos.marcaAtiva]}>
                      {marcada ? <Check size={12} color={cores.sobreEscuro} strokeWidth={3} /> : null}
                    </View>
                    <View style={estilos.flex}>
                      <Texto variante="corpoForte">{NOME_AREA[area.id]}</Texto>
                      <Texto variante="pequeno" cor="secundario">
                        {formatarInteiro(area.questoesDisponiveis)} questões
                      </Texto>
                    </View>
                  </Pressable>
                )
              })}
            </View>
            <BotaoPersonalizar rotulo="Escolher quantas de cada categoria" onPress={() => setJanela('categorias')} />
            {errors.areas?.message ? <AvisoErro mensagem={errors.areas.message} /> : null}
          </>
        )}
      </Bloco>

      <Bloco titulo="4 · TEMPO">
        <Texto variante="pequeno" cor="secundario">
          O cronômetro é só uma referência: você responde no seu ritmo e o tempo total aparece ao lado.
        </Texto>
        {MODOS_CRONOMETRO.map((modo) => {
          const ativo = cronometrado === modo.cronometrado
          return (
            <Pressable
              key={modo.titulo}
              onPress={() => setValue('cronometrado', modo.cronometrado)}
              accessibilityRole="radio"
              accessibilityState={{ selected: ativo }}
              style={[estilos.categoria, ativo && estilos.categoriaMarcada]}
            >
              <View style={[estilos.radio, ativo && estilos.radioAtivo]} />
              <View style={estilos.flex}>
                <Texto variante="corpoForte">{modo.titulo}</Texto>
                <Texto variante="pequeno" cor="secundario">
                  {modo.texto}
                </Texto>
              </View>
            </Pressable>
          )
        })}
        {cronometrado ? (
          <View style={estilos.tempos}>
            <Texto variante="pequenoForte">Tempo de referência por questão</Texto>
            <View style={estilos.pilulas}>
              {temposPorQuestao.map((segundos) => (
                <Chip
                  key={segundos}
                  selecionado={segundosPorQuestao === segundos}
                  onPress={() => setValue('segundosPorQuestao', segundos)}
                >
                  {SELO_TEMPO[segundos]
                    ? `${formatarTempoPorQuestao(segundos)} · ${SELO_TEMPO[segundos]}`
                    : formatarTempoPorQuestao(segundos)}
                </Chip>
              ))}
            </View>
          </View>
        ) : null}
      </Bloco>

      <Card fundo="creme" style={estilos.resumo}>
        <Texto variante="subtitulo">Resumo</Texto>
        {resumo.map((linha) => (
          <View key={linha.rotulo} style={estilos.linhaResumo}>
            <Texto variante="pequeno" cor="secundario">
              {linha.rotulo}
            </Texto>
            <Texto variante="pequenoForte" style={estilos.valorResumo}>
              {linha.valor}
            </Texto>
          </View>
        ))}
        {criar.isError ? <AvisoErro mensagem={criar.error.message} /> : null}
        <Botao
          onPress={() => void enviar()}
          disabled={erroTamanho !== null}
          carregando={criar.isPending}
          textoCarregando="Criando…"
        >
          Começar simulado
        </Botao>
        <Botao variante="contorno" disabled={criar.isPending} onPress={() => router.back()}>
          Cancelar
        </Botao>
        <Texto variante="pequeno" cor="secundario">
          Suas respostas ficam salvas a cada questão. Dá para sair e continuar depois de onde parou.
        </Texto>
      </Card>

      <JanelaTamanho
        aberta={janela === 'tamanho'}
        inicial={quantidade ?? tamanhoAtual?.questoes ?? 20}
        maximo={maximoTamanho}
        limite={limiteQuestoes}
        descreverTempo={descreverQuestoes}
        onConfirmar={(n) => setValue('quantidade', n)}
        onFechar={() => setJanela(null)}
      />
      <JanelaCategorias
        aberta={janela === 'categorias'}
        areas={areas}
        inicial={quantidades ?? dividir(totalQuestoes, areasSel)}
        limite={limiteQuestoes}
        descreverTempo={descreverQuestoes}
        onConfirmar={(novas: Quantidades) => setValue('quantidades', novas)}
        onFechar={() => setJanela(null)}
      />
    </View>
  )
}

function Bloco({ titulo, extra, children }: { titulo: string; extra?: ReactNode; children: ReactNode }) {
  return (
    <View style={estilos.bloco}>
      <View style={estilos.blocoTopo}>
        <Texto variante="rotulo" cor="secundario" style={estilos.flex}>
          {titulo}
        </Texto>
        {extra}
      </View>
      {children}
    </View>
  )
}

type PersonalizadoProps = {
  titulo: string
  descricao: string
  onEditar: () => void
  rotuloVoltar: string
  onVoltar: () => void
}

function Personalizado({ titulo, descricao, onEditar, rotuloVoltar, onVoltar }: PersonalizadoProps) {
  return (
    <Card style={estilos.personalizado}>
      <Tag variante="assinante">Personalizado</Tag>
      <Texto variante="corpoForte">{titulo}</Texto>
      <Texto variante="pequeno" cor="secundario">
        {descricao}
      </Texto>
      <View style={estilos.acoesPersonalizado}>
        <Pressable style={estilos.acaoTexto} onPress={onEditar} hitSlop={espacos.xs}>
          <Pencil size={14} color={cores.verde} />
          <Texto variante="pequenoForte" cor="destaque">
            Editar
          </Texto>
        </Pressable>
        <Pressable style={estilos.acaoTexto} onPress={onVoltar} hitSlop={espacos.xs}>
          <RotateCcw size={14} color={cores.verde} />
          <Texto variante="pequenoForte" cor="destaque">
            {rotuloVoltar}
          </Texto>
        </Pressable>
      </View>
    </Card>
  )
}

function BotaoPersonalizar({ rotulo, onPress }: { rotulo: string; onPress: () => void }) {
  return (
    <Pressable style={estilos.personalizar} onPress={onPress} accessibilityRole="button">
      <Plus size={16} color={cores.verde} />
      <Texto variante="pequenoForte" cor="destaque">
        {rotulo}
      </Texto>
    </Pressable>
  )
}

const estilos = StyleSheet.create({
  conteudo: { padding: espacos.md, gap: espacos.lg },
  bloco: { gap: espacos.sm },
  blocoTopo: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  flex: { flex: 1 },
  pilulas: { flexDirection: 'row', flexWrap: 'wrap', gap: espacos.sm },
  categorias: { gap: espacos.sm },
  categoria: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md - 4,
    padding: espacos.md - 2,
    borderRadius: raios.lg,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  categoriaMarcada: { borderColor: cores.verde, backgroundColor: cores.verdeSuave },
  apagado: { opacity: 0.5 },
  marca: {
    width: 20,
    height: 20,
    borderRadius: raios.sm,
    borderWidth: 1.5,
    borderColor: cores.borda,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marcaAtiva: { backgroundColor: cores.verde, borderColor: cores.verde },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: cores.borda },
  radioAtivo: { borderColor: cores.verde, borderWidth: 5 },
  tempos: { gap: espacos.sm, marginTop: espacos.xs },
  personalizado: { gap: espacos.xs },
  acoesPersonalizado: { flexDirection: 'row', flexWrap: 'wrap', gap: espacos.md, marginTop: espacos.xs },
  acaoTexto: { flexDirection: 'row', alignItems: 'center', gap: espacos.xs },
  personalizar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espacos.xs,
    padding: espacos.md - 4,
    borderRadius: raios.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: cores.verdeMedio,
  },
  resumo: { gap: espacos.sm },
  linhaResumo: { flexDirection: 'row', justifyContent: 'space-between', gap: espacos.md },
  valorResumo: { flexShrink: 1, textAlign: 'right' },
})
