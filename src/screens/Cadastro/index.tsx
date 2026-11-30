import { useQueryClient } from '@tanstack/react-query'
import { router, Stack, useNavigation } from 'expo-router'
import { ChevronLeft, X } from 'lucide-react-native'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Pressable, StyleSheet, View } from 'react-native'
import { BarraProgresso } from '@/components/ui/BarraProgresso/BarraProgresso'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import { useCadastrar, useConferirEmail } from '@/features/auth'
import { type AceiteDocumento, documentosKeys } from '@/features/documentos'
import { useFecharJanela } from '@/hooks/useFecharJanela'
import { ErroApi } from '@/lib/api/erros'
import { ROTAS } from '@/routes/paths'
import { cores, espacos } from '@/theme/tokens'
import { type CamposCadastro, EtapaDados } from './components/EtapaDados'
import { EtapaTermos } from './components/EtapaTermos'

const EMAIL_JA_CADASTRADO = 'Já existe uma conta com este e-mail. Entre na sua conta ou use "Esqueci minha senha".'

export function Cadastro() {
  const [etapa, setEtapa] = useState<1 | 2>(1)
  const cadastrar = useCadastrar()
  const conferirEmail = useConferirEmail()
  const queryClient = useQueryClient()
  const navigation = useNavigation()
  const fechar = useFecharJanela()

  const { control, handleSubmit, trigger, getValues, setError, setFocus } = useForm<CamposCadastro>({
    defaultValues: { nome: '', email: '', senha: '' },
  })

  // Só avança para os termos com os dados válidos e o e-mail ainda sem conta
  async function continuar() {
    const valido = await trigger(['nome', 'email', 'senha'])
    if (!valido) return
    conferirEmail.mutate(getValues('email').trim(), {
      onSuccess: (disponivel) => {
        if (disponivel) setEtapa(2)
        else setError('email', { message: EMAIL_JA_CADASTRADO })
      },
    })
  }

  // Os aceites vêm da etapa 2 (versões que a tela mostrou); os dados, do formulário
  function criarConta(aceites: AceiteDocumento[]) {
    void handleSubmit((campos) => {
      cadastrar.mutate(
        { nome: campos.nome.trim(), email: campos.email.trim(), senha: campos.senha, aceites },
        {
          // A conta nasce já com a sessão aberta
          onSuccess: fechar,
          // Erro de um campo dos dados (ex.: e-mail já cadastrado): volta à etapa 1 com a mensagem nele
          onError: (erro) => {
            const porCampo = erro instanceof ErroApi ? erro.campos : {}
            const camposDados = (['nome', 'email', 'senha'] as const).filter((campo) => porCampo[campo])
            camposDados.forEach((campo) => setError(campo, { message: porCampo[campo] }))
            if (camposDados.length > 0) {
              cadastrar.reset()
              setEtapa(1)
            }
            // Os termos mudaram enquanto a pessoa lia (409): busca o texto novo para aceitar de novo
            if (porCampo.aceites) void queryClient.invalidateQueries({ queryKey: documentosKeys.vigentes() })
          },
        },
      )
    })()
  }

  // Do login, "Entrar" volta para ele; aberto direto, troca o cadastro pelo login
  function irParaLogin() {
    if (navigation.canGoBack()) router.back()
    else router.replace(ROTAS.login)
  }

  function voltar() {
    if (etapa === 2) setEtapa(1)
    else if (navigation.canGoBack()) router.back()
    else fechar()
  }

  const podeVoltar = etapa === 2 || navigation.canGoBack()

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <Pressable onPress={voltar} hitSlop={espacos.sm} accessibilityRole="button" accessibilityLabel={podeVoltar ? 'Voltar' : 'Fechar'}>
              {podeVoltar ? <ChevronLeft size={24} color={cores.sobreEscuro} /> : <X size={22} color={cores.sobreEscuro} />}
            </Pressable>
          ),
          headerRight: () => (
            <Texto variante="pequeno" cor="claroSuave">
              Etapa {etapa} de 2
            </Texto>
          ),
          // Na etapa dos termos o gesto de voltar fecharia o cadastro inteiro
          gestureEnabled: etapa === 1,
        }}
      />
      <View style={estilos.progresso}>
        <BarraProgresso progresso={etapa / 2} cor={cores.verdeMedio} corTrilho={cores.azulSecundario} />
      </View>
      <Tela contentContainerStyle={estilos.conteudo}>
        {etapa === 1 ? (
          <EtapaDados
            control={control}
            setFocus={setFocus}
            conferindo={conferirEmail.isPending}
            erro={conferirEmail.isError ? conferirEmail.error.message : null}
            onContinuar={() => void continuar()}
            onEntrar={irParaLogin}
          />
        ) : (
          <EtapaTermos
            criando={cadastrar.isPending}
            erro={cadastrar.isError ? cadastrar.error.message : null}
            onVoltar={() => setEtapa(1)}
            onCriar={criarConta}
          />
        )}
      </Tela>
    </>
  )
}

const estilos = StyleSheet.create({
  progresso: {
    backgroundColor: cores.azulPrimario,
    paddingHorizontal: espacos.md,
    paddingBottom: espacos.md - 4,
  },
  conteudo: { padding: espacos.lg },
})
