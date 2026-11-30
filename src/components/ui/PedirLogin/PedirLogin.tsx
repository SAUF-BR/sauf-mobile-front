import { router } from 'expo-router'
import { LogIn } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, raios } from '@/theme/tokens'
import { Botao } from '../Botao/Botao'
import { Texto } from '../Texto/Texto'

type PedirLoginProps = {
  titulo: string
  descricao: string
}

// Tela de quem ainda não entrou (favoritos, notificações, minha conta): explica o que ganha e leva ao login
export function PedirLogin({ titulo, descricao }: PedirLoginProps) {
  return (
    <View style={estilos.caixa}>
      <View style={estilos.icone}>
        <LogIn size={22} color={cores.verde} />
      </View>
      <Texto variante="subtitulo" centro>
        {titulo}
      </Texto>
      <Texto cor="secundario" centro>
        {descricao}
      </Texto>
      <View style={estilos.acoes}>
        <Botao larguraTotal onPress={() => router.push(ROTAS.login)}>
          Entrar
        </Botao>
        <Botao larguraTotal variante="contorno" onPress={() => router.push(ROTAS.cadastro)}>
          Criar conta grátis
        </Botao>
      </View>
    </View>
  )
}

const estilos = StyleSheet.create({
  caixa: {
    alignItems: 'center',
    gap: espacos.sm,
    padding: espacos.lg,
    paddingTop: espacos.xl,
  },
  icone: {
    width: 52,
    height: 52,
    borderRadius: raios.total,
    backgroundColor: cores.verdeSuave,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: espacos.sm,
  },
  acoes: { alignSelf: 'stretch', gap: espacos.sm, marginTop: espacos.md },
})
