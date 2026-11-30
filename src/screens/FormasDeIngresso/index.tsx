import { router, useLocalSearchParams } from 'expo-router'
import * as WebBrowser from 'expo-web-browser'
import { Check, ExternalLink } from 'lucide-react-native'
import { type ComponentRef, useRef } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { Abas } from '@/components/ui/Abas/Abas'
import { Acordeao } from '@/components/ui/Acordeao/Acordeao'
import { Card } from '@/components/ui/Card/Card'
import { Esqueleto } from '@/components/ui/Esqueleto/Esqueleto'
import { Secao } from '@/components/ui/Secao/Secao'
import { Tag } from '@/components/ui/Tag/Tag'
import { Texto } from '@/components/ui/Texto/Texto'
import { formasIngressoMock } from '@/features/formasIngresso/mocks'
import { usePrazosForma } from '@/features/formasIngresso/prazos'
import type { FormaIngresso, FormaIngressoId, SituacaoPrazo } from '@/features/formasIngresso/types'
import { formatarDataExtenso } from '@/lib/utils'
import { cores, espacos, fontes, raios } from '@/theme/tokens'

const FORMA_PADRAO: FormaIngressoId = 'prouni'
const ABAS = formasIngressoMock.map((forma) => ({ valor: forma.id, rotulo: forma.nome }))

const ROTULO_SITUACAO: Partial<Record<SituacaoPrazo, string>> = { concluido: 'concluído', atual: 'agora' }

function periodo(inicio: string | null, fim: string | null) {
  if (!inicio) return 'A definir'
  if (!fim) return formatarDataExtenso(inicio)
  return `${formatarDataExtenso(inicio)} a ${formatarDataExtenso(fim)}`
}

function Prazos({ forma }: { forma: FormaIngresso }) {
  const { prazos, carregando } = usePrazosForma(forma)

  return (
    <Card>
      {prazos.map((prazo, indice) => {
        const ativo = prazo.situacao === 'atual'
        const concluido = prazo.situacao === 'concluido'
        return (
          <View key={prazo.titulo} style={[estilos.prazo, indice > 0 && estilos.divisor]}>
            <View style={[estilos.marcador, concluido && estilos.marcadorConcluido, ativo && estilos.marcadorAtual]} />
            <View style={estilos.flex}>
              <Texto variante="corpoForte" cor={prazo.situacao === 'futuro' || prazo.situacao === 'sem-data' ? 'secundario' : 'padrao'}>
                {prazo.titulo}
              </Texto>
              {carregando ? (
                <Esqueleto largura={120} altura={12} />
              ) : (
                <Texto variante="pequeno" cor="secundario">
                  {periodo(prazo.inicio, prazo.fim)}
                </Texto>
              )}
            </View>
            {ROTULO_SITUACAO[prazo.situacao] ? (
              <Tag variante={ativo ? 'assinante' : 'destaque'}>{ROTULO_SITUACAO[prazo.situacao]}</Tag>
            ) : null}
          </View>
        )
      })}
    </Card>
  )
}

export function FormasDeIngresso() {
  const { forma: formaParam } = useLocalSearchParams<{ forma?: FormaIngressoId }>()
  const rolagem = useRef<ComponentRef<typeof ScrollView>>(null)
  const forma =
    formasIngressoMock.find((item) => item.id === formaParam) ??
    formasIngressoMock.find((item) => item.id === FORMA_PADRAO) ??
    formasIngressoMock[0]

  function selecionar(id: FormaIngressoId) {
    router.setParams({ forma: id })
    rolagem.current?.scrollTo({ y: 0, animated: false })
  }

  return (
    <View style={estilos.raiz}>
      <View style={estilos.abas}>
        <Abas abas={ABAS} ativa={forma.id} onTrocar={selecionar} />
      </View>

      <ScrollView ref={rolagem} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={estilos.rolagem}>
        <View style={estilos.cabecalho}>
          <View style={estilos.linha}>
            <Tag variante="destaque">{forma.categoria}</Tag>
            <Texto variante="pequeno" cor="secundario">
              Atualizado em {forma.atualizadoEm}
            </Texto>
          </View>
          <Texto variante="tituloTela" accessibilityRole="header">
            {forma.nome}
          </Texto>
          <Texto cor="secundario">{forma.descricao}</Texto>
        </View>

        <View style={estilos.conteudo}>
          <View style={estilos.indicadores}>
            {forma.indicadores.map((indicador) => (
              <Card key={indicador.titulo} fundo="creme" style={estilos.indicador}>
                <Texto variante="rotulo" cor="secundario" style={estilos.flex}>
                  {indicador.titulo}
                </Texto>
                <Texto variante="corpoForte" style={estilos.valorIndicador}>
                  {indicador.valor}
                </Texto>
              </Card>
            ))}
          </View>

          <Secao titulo="Quem pode participar">
            {forma.requisitos.map((requisito) => (
              <View key={requisito} style={estilos.requisito}>
                <View style={estilos.check}>
                  <Check size={12} color={cores.verde} strokeWidth={3} />
                </View>
                <Texto cor="secundario" style={estilos.flex}>
                  {requisito}
                </Texto>
              </View>
            ))}
          </Secao>

          <Secao titulo="Como se inscrever">
            {forma.etapas.map((etapa, indice) => (
              <View key={etapa.titulo} style={estilos.etapa}>
                <View style={estilos.numeroEtapa}>
                  <Texto variante="pequenoForte" style={estilos.textoNumero}>
                    {String(indice + 1).padStart(2, '0')}
                  </Texto>
                </View>
                <View style={estilos.flex}>
                  <Texto variante="corpoForte">{etapa.titulo}</Texto>
                  <Texto variante="pequeno" cor="secundario">
                    {etapa.descricao}
                  </Texto>
                </View>
              </View>
            ))}
          </Secao>

          <Secao titulo="Prazos">
            <Prazos forma={forma} />
          </Secao>

          <Secao titulo="Perguntas frequentes">
            {forma.perguntasFrequentes.map((pergunta) => (
              <Acordeao key={pergunta.pergunta} pergunta={pergunta.pergunta} resposta={pergunta.resposta} />
            ))}
          </Secao>

          <Secao titulo="Fontes oficiais">
            {forma.linksOficiais.map((link) => (
              <Pressable
                key={link.url}
                accessibilityRole="link"
                onPress={() => void WebBrowser.openBrowserAsync(link.url)}
                style={({ pressed }) => [estilos.link, pressed && estilos.pressionado]}
              >
                <View style={estilos.flex}>
                  <Texto variante="corpoForte">{link.titulo}</Texto>
                  <Texto variante="pequeno" cor="secundario">
                    {link.descricao}
                  </Texto>
                </View>
                <ExternalLink size={16} color={cores.verde} />
              </Pressable>
            ))}
          </Secao>
        </View>
      </ScrollView>
    </View>
  )
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: cores.fundo },
  abas: { backgroundColor: cores.superficie, borderBottomWidth: 1, borderBottomColor: cores.borda },
  rolagem: { paddingBottom: espacos.xl },
  cabecalho: { backgroundColor: cores.creme, padding: espacos.md, gap: espacos.sm },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  conteudo: { padding: espacos.md, gap: espacos.lg },
  indicadores: { gap: espacos.sm },
  indicador: { flexDirection: 'row', alignItems: 'center', gap: espacos.md },
  valorIndicador: { fontFamily: fontes.sansNegrito, fontSize: 17 },
  flex: { flex: 1 },
  requisito: { flexDirection: 'row', gap: espacos.sm + 2, alignItems: 'flex-start' },
  check: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: cores.verdeSuave,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  etapa: { flexDirection: 'row', gap: espacos.md - 4 },
  numeroEtapa: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: cores.amarelo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoNumero: { color: cores.azulPrimario },
  prazo: { flexDirection: 'row', alignItems: 'center', gap: espacos.md - 4, paddingVertical: espacos.sm },
  divisor: { borderTopWidth: 1, borderTopColor: cores.borda },
  marcador: { width: 12, height: 12, borderRadius: 6, borderWidth: 1.5, borderColor: cores.borda },
  marcadorConcluido: { backgroundColor: cores.verde, borderColor: cores.verde },
  marcadorAtual: { backgroundColor: cores.amarelo, borderColor: cores.amarelo },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    padding: espacos.md,
    borderRadius: raios.md,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  pressionado: { backgroundColor: cores.fundo },
})
