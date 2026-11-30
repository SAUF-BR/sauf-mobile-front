import { router } from 'expo-router'
import { MailCheck } from 'lucide-react-native'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Pressable, StyleSheet, View } from 'react-native'
import { AvisoErro } from '@/components/ui/AvisoErro/AvisoErro'
import { Botao } from '@/components/ui/Botao/Botao'
import { CampoTexto } from '@/components/ui/CampoTexto/CampoTexto'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import { useEntrarComCodigo, useEsqueciSenha, validarEmail } from '@/features/auth'
import { useFecharJanela } from '@/hooks/useFecharJanela'
import { ErroApi } from '@/lib/api/erros'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, raios } from '@/theme/tokens'

// "Esqueci minha senha" em duas etapas (igual ao web): o e-mail recebe um código de 6
// dígitos e, com o código certo, a pessoa entra e cria a senha nova em Minha conta.
export function EsqueciSenha() {
  const [email, setEmail] = useState<string | null>(null)
  const pedir = useEsqueciSenha()

  function trocarEmail() {
    setEmail(null)
    pedir.reset()
  }

  return (
    <Tela contentContainerStyle={estilos.conteudo}>
      {email ? (
        <EtapaCodigo email={email} pedir={pedir} onTrocarEmail={trocarEmail} />
      ) : (
        <EtapaEmail pedir={pedir} onEnviado={setEmail} />
      )}
    </Tela>
  )
}

type Pedido = ReturnType<typeof useEsqueciSenha>

function EtapaEmail({ pedir, onEnviado }: { pedir: Pedido; onEnviado: (email: string) => void }) {
  const { control, handleSubmit } = useForm<{ email: string }>({ defaultValues: { email: '' } })

  const enviar = handleSubmit((campos) => {
    const destino = campos.email.trim()
    pedir.mutate(destino, { onSuccess: () => onEnviado(destino) })
  })

  return (
    <>
      <View style={estilos.cabecalho}>
        <Texto variante="tituloTela">Esqueci minha senha</Texto>
        <Texto cor="secundario">
          Informe o e-mail da sua conta. Enviaremos um código para você entrar e criar uma senha nova.
        </Texto>
      </View>
      <Controller
        control={control}
        name="email"
        rules={{ validate: validarEmail }}
        render={({ field, fieldState }) => (
          <CampoTexto
            rotulo="E-mail"
            autoComplete="email"
            textContentType="emailAddress"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="send"
            onSubmitEditing={() => void enviar()}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            erro={fieldState.error?.message}
          />
        )}
      />
      {pedir.isError ? <AvisoErro mensagem={pedir.error.message} /> : null}
      <Botao onPress={() => void enviar()} carregando={pedir.isPending} textoCarregando="Enviando…">
        Enviar código
      </Botao>
      <Botao variante="fantasma" onPress={() => router.back()}>
        Lembrei a senha
      </Botao>
    </>
  )
}

type EtapaCodigoProps = {
  email: string
  pedir: Pedido
  onTrocarEmail: () => void
}

function EtapaCodigo({ email, pedir, onTrocarEmail }: EtapaCodigoProps) {
  const entrar = useEntrarComCodigo()
  const fechar = useFecharJanela()
  const { control, handleSubmit, setError, reset } = useForm<{ codigo: string }>({ defaultValues: { codigo: '' } })

  const enviar = handleSubmit((campos) => {
    entrar.mutate(
      { email, codigo: campos.codigo.trim() },
      {
        // Minha conta abre já com a janela "Criar nova senha"
        onSuccess: () => {
          fechar()
          router.push(ROTAS.minhaConta)
        },
        onError: (erro) => {
          const mensagem = erro instanceof ErroApi ? erro.campos.codigo : undefined
          if (mensagem) setError('codigo', { message: mensagem })
        },
      },
    )
  })

  function reenviar() {
    reset()
    entrar.reset()
    pedir.mutate(email)
  }

  const erroSemCampo = entrar.isError && !(entrar.error instanceof ErroApi && entrar.error.campos.codigo)

  return (
    <>
      <View style={estilos.cabecalho}>
        <Texto variante="tituloTela">Digite o código</Texto>
        <Texto cor="secundario">
          Se houver uma conta com esse e-mail, enviamos um código de 6 números. Ele vale por 10 minutos.
        </Texto>
      </View>
      <View style={estilos.enviado} accessibilityLiveRegion="polite">
        <MailCheck size={18} color={cores.verde} />
        <Texto variante="pequeno" style={estilos.flex}>
          Enviado para <Texto variante="pequenoForte">{email}</Texto>. Confira também a caixa de spam.
        </Texto>
      </View>
      <Controller
        control={control}
        name="codigo"
        rules={{ validate: (valor) => /^\d{6}$/.test(valor.trim()) || 'O código tem 6 números' }}
        render={({ field, fieldState }) => (
          <CampoTexto
            rotulo="Código"
            placeholder="000000"
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={6}
            style={estilos.codigo}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            erro={fieldState.error?.message}
          />
        )}
      />
      {erroSemCampo ? <AvisoErro mensagem={entrar.error.message} /> : null}
      {pedir.isError ? <AvisoErro mensagem={pedir.error.message} /> : null}
      <Botao onPress={() => void enviar()} carregando={entrar.isPending} textoCarregando="Conferindo…">
        Entrar
      </Botao>
      <View style={estilos.acoes}>
        <Pressable onPress={reenviar} disabled={pedir.isPending} hitSlop={espacos.sm} accessibilityRole="button">
          <Texto variante="pequenoForte" cor="destaque">
            {pedir.isPending ? 'Enviando…' : 'Reenviar código'}
          </Texto>
        </Pressable>
        <Pressable onPress={onTrocarEmail} hitSlop={espacos.sm} accessibilityRole="button">
          <Texto variante="pequenoForte" cor="destaque">
            Usar outro e-mail
          </Texto>
        </Pressable>
      </View>
    </>
  )
}

const estilos = StyleSheet.create({
  conteudo: { gap: espacos.md, padding: espacos.lg },
  cabecalho: { gap: espacos.sm, marginBottom: espacos.sm },
  enviado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.sm,
    padding: espacos.md - 4,
    borderRadius: raios.md,
    backgroundColor: cores.verdeSuave,
  },
  flex: { flex: 1 },
  codigo: { letterSpacing: 8, fontSize: 22, textAlign: 'center' },
  acoes: { flexDirection: 'row', justifyContent: 'space-between', marginTop: espacos.sm },
})
