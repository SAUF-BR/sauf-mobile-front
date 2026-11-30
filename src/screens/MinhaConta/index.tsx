import { router } from 'expo-router'
import { type ReactNode, useState } from 'react'
import { Alert, StyleSheet, View } from 'react-native'
import { Avatar } from '@/components/ui/Avatar/Avatar'
import { Botao } from '@/components/ui/Botao/Botao'
import { Card } from '@/components/ui/Card/Card'
import { Carregando } from '@/components/ui/Carregando/Carregando'
import { EstadoConsulta } from '@/components/ui/EstadoConsulta/EstadoConsulta'
import { EstadoErro } from '@/components/ui/EstadoErro/EstadoErro'
import { ItemLista } from '@/components/ui/ItemLista/ItemLista'
import { PedirLogin } from '@/components/ui/PedirLogin/PedirLogin'
import { Tag } from '@/components/ui/Tag/Tag'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import { useAssinaturaAtual, usePlanos } from '@/features/assinatura'
import { useSair, useUsuarioAtual, type UsuarioAtual } from '@/features/auth'
import { formatarDataExtenso, formatarNumero } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos } from '@/theme/tokens'
import { AlterarSenha } from './components/AlterarSenha'
import { CartaoAssinatura } from './components/CartaoAssinatura'
import { EditarPerfil } from './components/EditarPerfil'

export function MinhaConta() {
  const { data: usuario, isPending, isError, error, isFetching, refetch } = useUsuarioAtual()

  if (isPending) return <Carregando mensagem="Carregando sua conta…" atraso />

  if (isError && usuario === undefined) {
    return (
      <EstadoErro
        titulo="Não foi possível carregar sua conta"
        descricao={error?.message}
        onTentarDeNovo={() => void refetch()}
        tentando={isFetching}
      />
    )
  }

  if (!usuario) {
    return (
      <Tela>
        <PedirLogin
          titulo="Entre na sua conta"
          descricao="Veja seus dados, sua assinatura e mantenha sua nota do ENEM atualizada."
        />
      </Tela>
    )
  }

  return <ContaLogada usuario={usuario} />
}

function ContaLogada({ usuario }: { usuario: UsuarioAtual }) {
  const consultaAssinatura = useAssinaturaAtual()
  const consultaPlanos = usePlanos()
  // Depois de sair, volta para o menu Mais (que passa a mostrar o convite para entrar)
  const sair = useSair({ onSuccess: () => router.dismissTo(ROTAS.mais) })

  // Entrou pelo código do "esqueci minha senha": a janela de senha já abre, sem pedir a atual
  const semSenhaAtual = usuario.trocaSenhaSemAtualAte !== null && new Date(usuario.trocaSenhaSemAtualAte) > new Date()
  const [editando, setEditando] = useState(false)
  const [alterandoSenha, setAlterandoSenha] = useState(semSenhaAtual)

  const plano = consultaPlanos.data?.find((item) => item.id === consultaAssinatura.data?.plano)

  function confirmarSaida() {
    Alert.alert('Sair da conta?', 'Você será desconectado neste aparelho. Seus favoritos e respostas continuam salvos.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => sair.mutate() },
    ])
  }

  return (
    <Tela semPadding atualizando={consultaAssinatura.isRefetching} onAtualizar={() => void consultaAssinatura.refetch()}>
      <View style={estilos.topo}>
        <View style={estilos.identidade}>
          <Avatar nome={usuario.nome} fotoUrl={usuario.fotoUrl} tamanho={64} />
          <View style={estilos.flex}>
            <Texto variante="tituloTela" numberOfLines={2}>
              {usuario.nome}
            </Texto>
            <Texto variante="pequeno" cor="secundario">
              {usuario.email}
            </Texto>
          </View>
        </View>
        <View style={estilos.tags}>
          <Tag variante="assinante">{plano ? `Plano ${plano.nome}` : 'Plano Free'}</Tag>
          {usuario.notaEnem !== null ? <Tag variante="destaque">{`ENEM ${formatarNumero(usuario.notaEnem)}`}</Tag> : null}
        </View>
        <Botao variante="contorno" onPress={() => setEditando(true)}>
          Editar perfil
        </Botao>
      </View>

      <View style={estilos.conteudo}>
        <Secao titulo="Dados pessoais">
          <Card semPadding style={estilos.grupo}>
            <Linha rotulo="Nome" valor={usuario.nome} />
            <Linha
              rotulo="E-mail"
              valor={usuario.email}
              extra={
                <Tag variante={usuario.emailVerificado ? 'destaque' : 'neutro'}>
                  {usuario.emailVerificado ? 'Verificado' : 'Não verificado'}
                </Tag>
              }
            />
            <Linha rotulo="Nota do ENEM" valor={usuario.notaEnem !== null ? formatarNumero(usuario.notaEnem) : 'Não informada'} />
            <Linha rotulo="Conta criada em" valor={formatarDataExtenso(usuario.criadoEm, { comDia: false, comAno: true })} ultima />
          </Card>
        </Secao>

        <Secao titulo="Minha assinatura">
          {/* Só mostra depois de carregar, para não "piscar" como sem plano */}
          <EstadoConsulta
            consultas={[consultaAssinatura, consultaPlanos] as const}
            mensagemCarregando="Carregando assinatura…"
            tituloErro="Não foi possível carregar sua assinatura"
            compacto
          >
            {([assinatura, planos]) => (
              <CartaoAssinatura assinatura={assinatura} plano={planos.find((item) => item.id === assinatura?.plano)} />
            )}
          </EstadoConsulta>
        </Secao>

        <Secao titulo="Privacidade e segurança">
          <Card semPadding style={estilos.grupo}>
            <ItemLista
              titulo="Alterar senha"
              descricao={
                usuario.senhaAlteradaEm
                  ? `Última alteração em ${formatarDataExtenso(usuario.senhaAlteradaEm, { comAno: true })}`
                  : undefined
              }
              onPress={() => setAlterandoSenha(true)}
            />
            <ItemLista titulo="Termos de uso" onPress={() => router.push(ROTAS.documento('termos-uso'))} />
            <ItemLista titulo="Política de privacidade" onPress={() => router.push(ROTAS.documento('politica-privacidade'))} />
          </Card>
        </Secao>

        <Botao variante="contorno" carregando={sair.isPending} onPress={confirmarSaida}>
          Sair da conta
        </Botao>
      </View>

      <EditarPerfil usuario={usuario} aberta={editando} onFechar={() => setEditando(false)} />
      <AlterarSenha
        aberta={alterandoSenha}
        semSenhaAtual={semSenhaAtual}
        onFechar={() => setAlterandoSenha(false)}
        onConcluir={() => {
          setAlterandoSenha(false)
          Alert.alert('Senha alterada', 'Use a nova senha nos próximos acessos.')
        }}
      />
    </Tela>
  )
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <View style={estilos.secao}>
      <Texto variante="rotulo" cor="secundario">
        {titulo}
      </Texto>
      {children}
    </View>
  )
}

type LinhaProps = {
  rotulo: string
  valor: string
  extra?: ReactNode
  ultima?: boolean
}

function Linha({ rotulo, valor, extra, ultima = false }: LinhaProps) {
  return (
    <View style={[estilos.linha, !ultima && estilos.linhaBorda]}>
      <Texto variante="pequeno" cor="secundario">
        {rotulo}
      </Texto>
      <View style={estilos.valor}>
        <Texto variante="pequenoForte" numberOfLines={1} style={estilos.valorTexto}>
          {valor}
        </Texto>
        {extra}
      </View>
    </View>
  )
}

const estilos = StyleSheet.create({
  topo: { backgroundColor: cores.creme, padding: espacos.md, gap: espacos.md },
  identidade: { flexDirection: 'row', alignItems: 'center', gap: espacos.md },
  flex: { flex: 1 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: espacos.xs },
  conteudo: { padding: espacos.md, gap: espacos.lg },
  secao: { gap: espacos.sm },
  grupo: { overflow: 'hidden' },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espacos.md,
    paddingVertical: espacos.md - 2,
    paddingHorizontal: espacos.md,
  },
  linhaBorda: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: cores.borda },
  valor: { flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: espacos.xs },
  valorTexto: { flexShrink: 1, textAlign: 'right' },
})
