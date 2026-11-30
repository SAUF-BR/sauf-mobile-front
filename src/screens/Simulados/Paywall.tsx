import { router } from 'expo-router'
import { ListChecks, Lock, type LucideIcon, Timer, TrendingUp, Trophy } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'
import { Botao } from '@/components/ui/Botao/Botao'
import { CabecalhoTela } from '@/components/ui/CabecalhoTela/CabecalhoTela'
import { Card } from '@/components/ui/Card/Card'
import { Secao } from '@/components/ui/Secao/Secao'
import { Tag } from '@/components/ui/Tag/Tag'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import { planoGratuito, usePlanos } from '@/features/assinatura'
import { useUsuarioAtual } from '@/features/auth'
import { formatarMoeda } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, raios } from '@/theme/tokens'

type Recurso = {
  id: string
  titulo: string
  descricao: string
  plano: 'basic' | 'plus'
  icone: LucideIcon
}

const ROTULO_PLANO = { basic: 'A partir do Basic', plus: 'Plano Plus' }

// Conteúdo editorial (o mesmo do paywall do web)
const RECURSOS: Recurso[] = [
  {
    id: 'simulados',
    titulo: 'Simulados',
    descricao: 'Monte provas por vestibular, categoria e quantidade de questões, e revise cada acerto e erro.',
    plano: 'basic',
    icone: ListChecks,
  },
  {
    id: 'acompanhamento',
    titulo: 'Meu acompanhamento',
    descricao: 'Um painel com sua evolução por categoria, aproveitamento médio e pontos fracos.',
    plano: 'plus',
    icone: TrendingUp,
  },
  {
    id: 'cronometro',
    titulo: 'Cronômetro',
    descricao: 'Marque o tempo real de estudo por sessão e veja quantas horas você dedicou na semana.',
    plano: 'plus',
    icone: Timer,
  },
  {
    id: 'ranking',
    titulo: 'Ranking',
    descricao: 'Compare seu desempenho com outros estudantes que treinam para os mesmos vestibulares.',
    plano: 'plus',
    icone: Trophy,
  },
]

// Exemplos ilustrativos do cartão "Meus simulados" (não são dados reais do usuário)
const PREVIA = [
  { id: 'enem-dia-2', titulo: 'Simulado ENEM · dia 2', detalhe: '45 questões · 32 acertos · 13 erros', aproveitamento: 72 },
  { id: 'uem-geral', titulo: 'Vestibular UEM · prova geral', detalhe: '40 questões · 26 acertos · 14 erros', aproveitamento: 64 },
]

// Quem não assina vê o que os simulados oferecem e os planos (vindos da API)
export function Paywall() {
  const { data: usuario } = useUsuarioAtual()
  const { data: planos } = usePlanos()
  const pagos = (planos ?? []).filter((plano) => !planoGratuito(plano))
  const precoInicial = pagos.length > 0 ? Math.min(...pagos.map((plano) => plano.precoMensal)) : null
  // Visitante precisa entrar antes de assinar
  const assinar = () => router.push(usuario ? ROTAS.planos : ROTAS.login)

  return (
    <Tela
      semPadding
      rodape={
        <>
          <Botao onPress={assinar}>{usuario ? 'Assinar para acessar' : 'Entrar para assinar'}</Botao>
          <Botao variante="contorno" onPress={() => router.push(ROTAS.planos)}>
            Comparar planos
          </Botao>
        </>
      }
    >
      <CabecalhoTela
        sobretitulo={
          <View style={estilos.selo}>
            <Tag variante="assinante">RECURSO DE ASSINANTES</Tag>
            {precoInicial !== null ? (
              <Texto variante="pequeno" cor="secundario">
                a partir de {formatarMoeda(precoInicial)}/mês
              </Texto>
            ) : null}
          </View>
        }
        titulo={
          <Texto variante="tituloTela">
            Treine com simulados de verdade e{' '}
            <Texto variante="tituloTela" cor="destaque" italico>
              acompanhe sua evolução
            </Texto>
          </Texto>
        }
        descricao="Monte simulados do ENEM e dos vestibulares das universidades, revise o que acertou e errou por categoria e acompanhe seu progresso ao longo dos meses."
      />

      <View style={estilos.conteudo}>
        <Card style={estilos.previa}>
          <View style={estilos.linha}>
            <Texto variante="subtitulo" style={estilos.flex}>
              Meus simulados
            </Texto>
            <Texto variante="pequeno" cor="secundario">
              prévia
            </Texto>
          </View>
          <View importantForAccessibility="no-hide-descendants" style={estilos.previaLista}>
            {PREVIA.map((simulado) => (
              <View key={simulado.id} style={estilos.linha}>
                <View style={estilos.nota}>
                  <Texto variante="corpoForte" cor="destaque">
                    {simulado.aproveitamento}%
                  </Texto>
                </View>
                <View style={estilos.flex}>
                  <Texto variante="corpoForte">{simulado.titulo}</Texto>
                  <Texto variante="pequeno" cor="secundario">
                    {simulado.detalhe}
                  </Texto>
                </View>
              </View>
            ))}
          </View>
          <View style={estilos.bloqueio}>
            <View style={estilos.cadeado}>
              <Lock size={16} color={cores.amareloEscuro} />
            </View>
            <Texto variante="pequeno" cor="secundario">
              Disponível com assinatura
            </Texto>
          </View>
        </Card>

        <Secao titulo="O que você encontra aqui">
          <View style={estilos.recursos}>
            {RECURSOS.map((recurso) => {
              const Icone = recurso.icone
              return (
                <Card key={recurso.id} style={estilos.recurso}>
                  <View style={estilos.linha}>
                    <View style={estilos.icone}>
                      <Icone size={18} color={cores.verde} />
                    </View>
                    <Texto variante="subtitulo">{recurso.titulo}</Texto>
                  </View>
                  <Texto variante="pequeno" cor="secundario">
                    {recurso.descricao}
                  </Texto>
                  <Texto variante="rotulo" cor={recurso.plano === 'plus' ? 'amareloEscuro' : 'secundario'}>
                    {ROTULO_PLANO[recurso.plano].toUpperCase()}
                  </Texto>
                </Card>
              )
            })}
          </View>
        </Secao>

        <Card fundo="amarelo" style={estilos.banner}>
          <Texto variante="subtitulo">Você ainda não tem uma assinatura ativa</Texto>
          <Texto variante="pequeno" cor="secundario">
            Para criar simulados e revisar suas respostas é preciso assinar um dos planos. O Basic já libera os
            simulados do ENEM; o Plus inclui meu acompanhamento, cronômetro e ranking.
          </Texto>
          {pagos.map((plano) => (
            <Card key={plano.id} style={[estilos.plano, plano.selo ? estilos.planoDestaque : null]}>
              <View style={estilos.linha}>
                <Texto variante="corpoForte">{plano.nome}</Texto>
                {plano.selo ? <Tag variante="escuro">{plano.selo.toUpperCase()}</Tag> : null}
                <View style={estilos.flex} />
                <Texto variante="corpoForte">
                  {formatarMoeda(plano.precoMensal)}
                  <Texto variante="pequeno" cor="secundario">
                    /mês
                  </Texto>
                </Texto>
              </View>
              <Texto variante="pequeno" cor="secundario">
                {plano.descricao}
              </Texto>
            </Card>
          ))}
        </Card>
      </View>
    </Tela>
  )
}

const estilos = StyleSheet.create({
  selo: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm, flexWrap: 'wrap' },
  conteudo: { padding: espacos.md, gap: espacos.lg },
  flex: { flex: 1 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espacos.md - 4 },
  previa: { gap: espacos.md - 4 },
  previaLista: { gap: espacos.md - 4 },
  nota: {
    width: 52,
    paddingVertical: espacos.sm,
    alignItems: 'center',
    borderRadius: raios.md,
    backgroundColor: cores.verdeSuave,
  },
  bloqueio: {
    alignItems: 'center',
    gap: espacos.xs,
    paddingTop: espacos.md - 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: cores.borda,
  },
  cadeado: {
    width: 36,
    height: 36,
    borderRadius: raios.total,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recursos: { gap: espacos.md - 4 },
  recurso: { gap: espacos.sm },
  icone: {
    width: 32,
    height: 32,
    borderRadius: raios.md,
    backgroundColor: cores.verdeSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  banner: { gap: espacos.sm },
  plano: { gap: espacos.xs },
  planoDestaque: { borderColor: cores.verde },
})
