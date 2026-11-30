import { NativeTabs } from 'expo-router/native-tabs'
import { useUsuarioAtual } from '@/features/auth'
import { useTotalNotificacoesNaoLidas } from '@/features/notificacoes'
import { cores, fontes } from '@/theme/tokens'

// Abas nativas (UITabBarController / BottomNavigationView), regra navigation-native-navigators
export default function TabsLayout() {
  const { data: usuario } = useUsuarioAtual()
  const { data: naoLidas = 0 } = useTotalNotificacoesNaoLidas({ enabled: Boolean(usuario) })

  return (
    <NativeTabs
      backgroundColor={cores.superficie}
      tintColor={cores.verde}
      iconColor={{ default: cores.cinza, selected: cores.verde }}
      indicatorColor={cores.verdeSuave}
      labelStyle={{
        default: { fontFamily: fontes.sansMedia, fontSize: 11, color: cores.textoSecundario },
        selected: { fontFamily: fontes.sansSemi, fontSize: 11, color: cores.verde },
      }}
    >
      <NativeTabs.Trigger name="(inicio)">
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
        <NativeTabs.Trigger.Label>Início</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="cursos">
        <NativeTabs.Trigger.Icon sf={{ default: 'book', selected: 'book.fill' }} md="menu_book" />
        <NativeTabs.Trigger.Label>Cursos</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="universidades">
        <NativeTabs.Trigger.Icon sf="building.columns" md="account_balance" />
        <NativeTabs.Trigger.Label>Univ.</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="simulados">
        <NativeTabs.Trigger.Icon sf={{ default: 'doc.text', selected: 'doc.text.fill' }} md="quiz" />
        <NativeTabs.Trigger.Label>Simulados</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="mais">
        <NativeTabs.Trigger.Icon sf="ellipsis.circle" md="menu" />
        <NativeTabs.Trigger.Label>Mais</NativeTabs.Trigger.Label>
        {naoLidas > 0 ? <NativeTabs.Trigger.Badge>{String(naoLidas)}</NativeTabs.Trigger.Badge> : null}
      </NativeTabs.Trigger>
    </NativeTabs>
  )
}
