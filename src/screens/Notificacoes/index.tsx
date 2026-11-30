import { Link, Stack } from 'expo-router'
import { ChevronRight } from 'lucide-react-native'
import { memo } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { EstadoConsulta } from '@/components/ui/EstadoConsulta/EstadoConsulta'
import { PedirLogin } from '@/components/ui/PedirLogin/PedirLogin'
import { Tag } from '@/components/ui/Tag/Tag'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import { useUsuarioAtual } from '@/features/auth'
import {
  contarNaoLidas,
  type Notificacao,
  useMarcarTodasComoLidas,
  useNotificacoes,
} from '@/features/notificacoes'
import { formatarTempoRelativo } from '@/lib/utils'
import { cores, espacos, fontes } from '@/theme/tokens'

export function Notificacoes() {
  const { data: usuario, isPending } = useUsuarioAtual()
  const consulta = useNotificacoes({ enabled: Boolean(usuario) })
  const marcarTodas = useMarcarTodasComoLidas()
  const naoLidas = contarNaoLidas(consulta.data ?? [])

  if (!isPending && !usuario) {
    return (
      <Tela>
        <PedirLogin
          titulo="Entre para ver suas notificações"
          descricao="Avisamos quando abrem inscrições, quando um prazo dos seus favoritos está acabando e mais."
        />
      </Tela>
    )
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: naoLidas > 0 ? () => <Tag variante="assinante">{`${naoLidas} ${naoLidas === 1 ? 'nova' : 'novas'}`}</Tag> : undefined,
        }}
      />
      <Tela semPadding atualizando={consulta.isRefetching} onAtualizar={() => void consulta.refetch()}>
        <EstadoConsulta
          consultas={[consulta] as const}
          mensagemCarregando="Carregando notificações…"
          tituloErro="Não foi possível carregar as notificações"
        >
          {([notificacoes]) =>
            notificacoes.length === 0 ? (
              <Texto cor="secundario" centro style={estilos.vazio}>
                Você não tem notificações por enquanto.
              </Texto>
            ) : (
              <View>
                {naoLidas > 0 ? (
                  <Pressable
                    style={estilos.marcarTodas}
                    onPress={() => marcarTodas.mutate()}
                    disabled={marcarTodas.isPending}
                    accessibilityRole="button"
                  >
                    <Texto variante="pequenoForte" cor="destaque">
                      Marcar todas como lidas
                    </Texto>
                  </Pressable>
                ) : null}
                {notificacoes.map((notificacao) => (
                  <ItemNotificacao key={notificacao.id} notificacao={notificacao} />
                ))}
              </View>
            )
          }
        </EstadoConsulta>
      </Tela>
    </>
  )
}

const ItemNotificacao = memo(function ItemNotificacao({ notificacao }: { notificacao: Notificacao }) {
  const { lida } = notificacao

  return (
    <View style={[estilos.item, !lida && estilos.itemNaoLido]}>
      <View style={[estilos.ponto, lida && estilos.pontoLido]} />
      <View style={estilos.corpo}>
        <View style={estilos.linhaTitulo}>
          <Texto variante="corpoForte" style={[estilos.titulo, lida && estilos.textoLido]}>
            {notificacao.titulo}
          </Texto>
          <Texto variante="pequeno" cor="secundario">
            {formatarTempoRelativo(notificacao.criadaEm)}
          </Texto>
        </View>
        <Texto variante="pequeno" cor="secundario" style={lida && estilos.textoLido}>
          {notificacao.descricao}
        </Texto>
        {notificacao.acao ? (
          <Link href={notificacao.acao.para} asChild>
            <Pressable style={estilos.acao} hitSlop={espacos.xs}>
              <Texto variante="pequenoForte" cor="destaque">
                {notificacao.acao.rotulo}
              </Texto>
              <ChevronRight size={14} color={cores.verde} />
            </Pressable>
          </Link>
        ) : null}
      </View>
    </View>
  )
})

const estilos = StyleSheet.create({
  vazio: { padding: espacos.xl },
  marcarTodas: {
    alignItems: 'flex-end',
    paddingHorizontal: espacos.md,
    paddingVertical: espacos.md - 2,
    backgroundColor: cores.superficie,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: cores.borda,
  },
  item: {
    flexDirection: 'row',
    gap: espacos.md - 4,
    padding: espacos.md,
    backgroundColor: cores.superficie,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: cores.borda,
  },
  itemNaoLido: { backgroundColor: cores.fundo },
  ponto: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 7,
    backgroundColor: cores.amarelo,
  },
  pontoLido: { backgroundColor: cores.borda },
  corpo: { flex: 1, gap: espacos.xs },
  linhaTitulo: { flexDirection: 'row', alignItems: 'flex-start', gap: espacos.sm },
  titulo: { flex: 1 },
  textoLido: { color: cores.textoSecundario, fontFamily: fontes.sans },
  acao: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: espacos.xs },
})
