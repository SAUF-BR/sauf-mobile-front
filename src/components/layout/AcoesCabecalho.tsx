import { Link } from 'expo-router'
import { Bell, Heart } from 'lucide-react-native'
import { Pressable, StyleSheet, View } from 'react-native'
import { Avatar } from '@/components/ui/Avatar/Avatar'
import { useUsuarioAtual } from '@/features/auth'
import { useTotalNotificacoesNaoLidas } from '@/features/notificacoes'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, raios } from '@/theme/tokens'

/**
 * Atalhos à direita do cabeçalho (favoritos, notificações e conta), como no header do
 * web. Visitante vê "Entrar" no lugar do avatar.
 */
export function AcoesCabecalho({ semFavoritos = false }: { semFavoritos?: boolean }) {
  const { data: usuario } = useUsuarioAtual()
  const { data: naoLidas = 0 } = useTotalNotificacoesNaoLidas({ enabled: Boolean(usuario) })

  return (
    <View style={estilos.acoes}>
      {!semFavoritos ? (
        <Link href={ROTAS.favoritos} asChild>
          <Pressable style={estilos.botao} accessibilityLabel="Meus favoritos" hitSlop={espacos.xs}>
            <Heart size={16} color={cores.amarelo} fill={cores.amarelo} />
          </Pressable>
        </Link>
      ) : null}
      <Link href={ROTAS.notificacoes} asChild>
        <Pressable
          style={estilos.botao}
          accessibilityLabel={naoLidas > 0 ? `Notificações, ${naoLidas} não lidas` : 'Notificações'}
          hitSlop={espacos.xs}
        >
          <Bell size={16} color={cores.sobreEscuro} />
          {naoLidas > 0 ? <View style={estilos.ponto} /> : null}
        </Pressable>
      </Link>
      <Link href={usuario ? ROTAS.minhaConta : ROTAS.login} asChild>
        <Pressable accessibilityLabel={usuario ? 'Minha conta' : 'Entrar'} hitSlop={espacos.xs}>
          {usuario ? (
            <Avatar nome={usuario.nome} fotoUrl={usuario.fotoUrl} tamanho={30} />
          ) : (
            <Avatar nome="Visitante" tamanho={30} cor="neutro" />
          )}
        </Pressable>
      </Link>
    </View>
  )
}

const estilos = StyleSheet.create({
  acoes: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm + 2 },
  botao: {
    width: 30,
    height: 30,
    borderRadius: raios.sm,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ponto: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: cores.amarelo,
  },
})
