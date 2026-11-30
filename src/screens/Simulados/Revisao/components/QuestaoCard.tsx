import { Check, X } from 'lucide-react-native'
import { memo, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Texto } from '@/components/ui/Texto/Texto'
import { ConteudoQuestao, etiquetaQuestao, type Alternativa, type QuestaoRevisao } from '@/features/simulados'
import { formatarTempoQuestao } from '@/lib/utils'
import { cores, espacos, fontes, raios } from '@/theme/tokens'

// Texto-base maior que isso começa recolhido
const LIMITE_TEXTO_BASE = 320

const ROTULO_STATUS = {
  acerto: 'Acertou',
  erro: 'Errou',
  em_branco: 'Em branco',
} as const

type CaixaRespostaProps = {
  tipo: 'correta' | 'incorreta'
  alternativa: Alternativa
  legenda: string
}

function CaixaResposta({ tipo, alternativa, legenda }: CaixaRespostaProps) {
  const correta = tipo === 'correta'
  const Icone = correta ? Check : X

  return (
    <View style={[estilos.caixa, correta ? estilos.caixaCorreta : estilos.caixaIncorreta]}>
      <View style={[estilos.icone, { backgroundColor: correta ? cores.verde : cores.erro }]}>
        <Icone size={14} color={cores.sobreEscuro} strokeWidth={3} />
      </View>
      <View style={estilos.caixaTexto}>
        <ConteudoQuestao texto={`${alternativa.rotulo} · ${alternativa.texto}`} />
        <Texto variante="pequeno" style={{ color: correta ? cores.verde : cores.erro }}>
          {legenda}
        </Texto>
      </View>
    </View>
  )
}

export const QuestaoCard = memo(function QuestaoCard({ questao, ativa }: { questao: QuestaoRevisao; ativa: boolean }) {
  const [textoAberto, setTextoAberto] = useState(false)
  const { ordem, area, ano, textoBase, comando, alternativas, resultado, deixadaEmBranco, tempoSegundos } = questao

  const marcada = alternativas.find((alt) => alt.rotulo === questao.alternativaMarcada)
  const correta = alternativas.find((alt) => alt.rotulo === questao.alternativaCorreta)
  const textoLongo = textoBase !== null && textoBase.length > LIMITE_TEXTO_BASE
  const rotuloStatus = resultado === 'em_branco' && !deixadaEmBranco ? 'Sem resposta' : ROTULO_STATUS[resultado]

  return (
    <View style={[estilos.card, estilos[resultado], ativa && estilos.ativa]}>
      <View style={estilos.cabecalho}>
        <Texto variante="corpoForte">Questão {ordem}</Texto>
        <View style={[estilos.tag, deixadaEmBranco ? estilos.tagEscolhida : estilosTag[resultado]]}>
          <Texto style={[estilos.textoTag, deixadaEmBranco ? estilos.textoEscolhida : estilosTextoTag[resultado]]}>{rotuloStatus}</Texto>
        </View>
        <View style={estilos.tag}>
          <Texto style={estilos.textoTag}>{etiquetaQuestao(area, ano)}</Texto>
        </View>
      </View>

      {textoBase ? (
        <View>
          <View style={textoLongo && !textoAberto ? estilos.recolhido : undefined}>
            <ConteudoQuestao texto={textoBase} />
          </View>
          {textoLongo && (
            <Pressable
              onPress={() => setTextoAberto((aberto) => !aberto)}
              accessibilityRole="button"
              accessibilityState={{ expanded: textoAberto }}
              hitSlop={8}
            >
              <Texto variante="pequenoForte" cor="destaque">
                {textoAberto ? 'Recolher texto' : 'Ver texto completo'}
              </Texto>
            </Pressable>
          )}
        </View>
      ) : null}

      <ConteudoQuestao texto={comando} destaque />

      {resultado === 'erro' && marcada && <CaixaResposta tipo="incorreta" alternativa={marcada} legenda="Sua resposta · incorreta" />}

      {resultado === 'em_branco' && (
        <View style={[estilos.caixa, estilos.caixaEmBranco]}>
          <View style={estilos.circulo} />
          <View style={estilos.caixaTexto}>
            <Texto variante="corpoForte" cor="secundario">
              {deixadaEmBranco ? 'Você deixou em branco' : 'Você não respondeu'}
            </Texto>
            <Texto variante="pequeno" cor="secundario">
              Questões em branco contam como erro na média
            </Texto>
          </View>
        </View>
      )}

      {correta && (
        <CaixaResposta
          tipo="correta"
          alternativa={correta}
          legenda={resultado === 'acerto' ? 'Sua resposta · correta' : 'Resposta correta'}
        />
      )}

      <Texto variante="pequeno" cor="secundario">
        Tempo na questão: {formatarTempoQuestao(tempoSegundos)}
      </Texto>
    </View>
  )
})

const estilos = StyleSheet.create({
  card: {
    gap: espacos.sm + 4,
    padding: espacos.md,
    borderRadius: raios.lg,
    borderWidth: 1,
    borderLeftWidth: 4,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  acerto: { borderLeftColor: cores.verde },
  erro: { borderLeftColor: cores.erro },
  em_branco: { borderLeftColor: cores.cinza, backgroundColor: cores.fundo },
  ativa: {
    borderColor: cores.azulPrimario,
    borderWidth: 1.5,
    borderLeftWidth: 4,
  },
  cabecalho: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: espacos.sm,
  },
  tag: {
    borderRadius: raios.sm,
    paddingHorizontal: espacos.sm,
    paddingVertical: espacos.xxs,
    backgroundColor: cores.placeholder,
  },
  tagEscolhida: { backgroundColor: cores.amareloSuave },
  textoTag: {
    fontFamily: fontes.sansMedia,
    fontSize: 12,
    color: cores.textoSecundario,
  },
  textoEscolhida: { color: cores.amareloEscuro },
  recolhido: { maxHeight: 180, overflow: 'hidden', marginBottom: espacos.xs },
  caixa: {
    flexDirection: 'row',
    gap: espacos.sm + 4,
    padding: espacos.sm + 4,
    borderRadius: raios.md,
    borderWidth: 1,
  },
  caixaCorreta: { borderColor: cores.verde, backgroundColor: cores.verdeSuave },
  caixaIncorreta: {
    borderColor: cores.erroBorda,
    backgroundColor: cores.erroFundo,
  },
  caixaEmBranco: {
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  caixaTexto: { flex: 1, gap: espacos.xxs },
  icone: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  circulo: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: cores.cinza,
    marginTop: 2,
  },
})

const estilosTag = StyleSheet.create({
  acerto: { backgroundColor: cores.verdeSuave },
  erro: { backgroundColor: cores.erroSuave },
  em_branco: { backgroundColor: cores.placeholder },
})

const estilosTextoTag = StyleSheet.create({
  acerto: { color: cores.verde },
  erro: { color: cores.erro },
  em_branco: { color: cores.textoSecundario },
})
