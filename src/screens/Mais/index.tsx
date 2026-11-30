import { router } from 'expo-router'
import { Bell, CalendarDays, ChevronRight, Compass, Heart, Settings, Sparkles } from 'lucide-react-native'
import { Alert, Pressable, StyleSheet, View } from 'react-native'
import { Avatar } from '@/components/ui/Avatar/Avatar'
import { Botao } from '@/components/ui/Botao/Botao'
import { Card } from '@/components/ui/Card/Card'
import { ItemLista } from '@/components/ui/ItemLista/ItemLista'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import { useAssinaturaAtual, usePlanos } from '@/features/assinatura'
import { useSair, useUsuarioAtual } from '@/features/auth'
import { useProximosPrazos } from '@/features/calendario'
import { useCursosFavoritosIds, useUniversidadesFavoritasIds } from '@/features/favoritos'
import { useTotalNotificacoesNaoLidas } from '@/features/notificacoes'
import { ROTULO_AREA, useResultadoTeste } from '@/features/testeVocacional'
import { formatarNumero, formatarQuantidade } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, fontes, raios, tamanhos } from '@/theme/tokens'

const TAMANHO_ICONE = 18

export function Mais() {
  const { data: usuario } = useUsuarioAtual()
  const logado = Boolean(usuario)

  const { data: cursosIds } = useCursosFavoritosIds()
  const { data: universidadesIds } = useUniversidadesFavoritasIds()
  const { data: naoLidas = 0 } = useTotalNotificacoesNaoLidas({ enabled: logado })
  const { data: prazos } = useProximosPrazos(1)
  const { data: resultado } = useResultadoTeste()
  const sair = useSair()

  function confirmarSaida() {
    Alert.alert('Sair da conta?', 'Seus favoritos e respostas continuam salvos.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => sair.mutate() },
    ])
  }

  const descricaoFavoritos = logado
    ? `${formatarQuantidade(cursosIds?.size ?? 0, 'curso', 'cursos')} · ${formatarQuantidade(universidadesIds?.length ?? 0, 'universidade', 'universidades')}`
    : 'Entre para salvar cursos e universidades'

  return (
    <Tela semPadding>
      <CartaoPerfil />

      <View style={estilos.menu}>
        <ItemLista
          titulo="Meus favoritos"
          descricao={descricaoFavoritos}
          icone={<Heart size={TAMANHO_ICONE} color={cores.verde} fill={cores.verde} />}
          onPress={() => router.push(ROTAS.favoritos)}
        />
        <ItemLista
          titulo="Formas de ingresso"
          descricao="PROUNI, SISU, FIES e ENEM"
          icone={<Compass size={TAMANHO_ICONE} color={cores.verde} />}
          onPress={() => router.push(ROTAS.formasDeIngresso)}
        />
        <ItemLista
          titulo="Calendário acadêmico"
          descricao={prazos?.[0] ? `Próximo prazo: ${prazos[0].descricao.toLowerCase()}` : 'Inscrições, provas e resultados'}
          icone={<CalendarDays size={TAMANHO_ICONE} color={cores.verde} />}
          onPress={() => router.push(ROTAS.calendario)}
        />
        <ItemLista
          titulo="Teste vocacional"
          descricao={resultado ? `Concluído · área ${ROTULO_AREA[resultado.areaPrincipal]}` : 'Descubra as áreas que combinam com você'}
          icone={<Sparkles size={TAMANHO_ICONE} color={cores.amareloEscuro} />}
          fundoIcone="amarelo"
          onPress={() => router.push(resultado ? ROTAS.testeVocacionalResultado : ROTAS.testeVocacional)}
        />
        {logado ? (
          <ItemLista
            titulo="Notificações"
            descricao={naoLidas > 0 ? formatarQuantidade(naoLidas, 'não lida', 'não lidas') : 'Tudo em dia'}
            icone={<Bell size={TAMANHO_ICONE} color={cores.verde} />}
            direita={naoLidas > 0 ? <Contador valor={naoLidas} /> : undefined}
            semSeta={naoLidas > 0}
            onPress={() => router.push(ROTAS.notificacoes)}
          />
        ) : null}
        {logado ? (
          <ItemLista
            titulo="Minha conta"
            descricao="Dados pessoais e assinatura"
            icone={<Settings size={TAMANHO_ICONE} color={cores.verde} />}
            onPress={() => router.push(ROTAS.minhaConta)}
          />
        ) : null}
      </View>

      {logado ? (
        <Card fundo="creme" style={estilos.sair}>
          <Texto variante="subtitulo">Sair da conta</Texto>
          <Texto variante="pequeno" cor="secundario">
            Seus favoritos e respostas continuam salvos.
          </Texto>
          <Botao variante="contorno" larguraTotal carregando={sair.isPending} onPress={confirmarSaida}>
            Sair da conta
          </Botao>
        </Card>
      ) : null}
    </Tela>
  )
}

// Topo da aba: quem está logado vê nome, plano e nota; visitante é convidado a entrar
function CartaoPerfil() {
  const { data: usuario } = useUsuarioAtual()
  const { data: planos } = usePlanos()
  const { data: assinatura } = useAssinaturaAtual({ enabled: Boolean(usuario) })

  if (!usuario) {
    return (
      <Pressable style={estilos.perfil} onPress={() => router.push(ROTAS.login)} accessibilityRole="button">
        <Avatar nome="Visitante" tamanho={52} cor="neutro" />
        <View style={estilos.perfilTextos}>
          <Texto variante="subtitulo">Entre na sua conta</Texto>
          <Texto variante="pequeno" cor="secundario">
            Salve favoritos, faça simulados e acompanhe prazos
          </Texto>
        </View>
        <ChevronRight size={18} color={cores.amareloEscuro} />
      </Pressable>
    )
  }

  const nomePlano = assinatura ? (planos?.find((plano) => plano.id === assinatura.plano)?.nome ?? 'Assinante') : 'Plano gratuito'
  const nota = usuario.notaEnem !== null ? ` · nota ENEM ${formatarNumero(usuario.notaEnem)}` : ''

  return (
    <Pressable style={estilos.perfil} onPress={() => router.push(ROTAS.minhaConta)} accessibilityRole="button">
      <Avatar nome={usuario.nome} fotoUrl={usuario.fotoUrl} tamanho={52} />
      <View style={estilos.perfilTextos}>
        <Texto variante="subtitulo" numberOfLines={1}>
          {usuario.nome}
        </Texto>
        <Texto variante="pequeno" cor="secundario">
          {nomePlano}
          {nota}
        </Texto>
      </View>
      <ChevronRight size={18} color={cores.amareloEscuro} />
    </Pressable>
  )
}

function Contador({ valor }: { valor: number }) {
  return (
    <View style={estilos.contador}>
      <Texto style={estilos.contadorTexto}>{valor > 99 ? '99+' : valor}</Texto>
    </View>
  )
}

const estilos = StyleSheet.create({
  perfil: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    padding: espacos.md + 2,
    backgroundColor: cores.creme,
  },
  perfilTextos: { flex: 1, gap: 2 },
  menu: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: cores.borda,
    gap: StyleSheet.hairlineWidth,
    backgroundColor: cores.borda,
  },
  contador: {
    minWidth: 24,
    height: 24,
    paddingHorizontal: 6,
    borderRadius: raios.total,
    backgroundColor: cores.amarelo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contadorTexto: { fontFamily: fontes.sansNegrito, fontSize: tamanhos.legenda + 1, color: cores.texto },
  sair: { margin: espacos.md, gap: espacos.sm },
})
