import { Link, router } from 'expo-router'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Pressable, StyleSheet, View } from 'react-native'
import { AvisoErro } from '@/components/ui/AvisoErro/AvisoErro'
import { Botao } from '@/components/ui/Botao/Botao'
import { CampoSenha } from '@/components/ui/CampoSenha/CampoSenha'
import { CampoTexto } from '@/components/ui/CampoTexto/CampoTexto'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import { limparSessaoExpirada, sessaoAcabouDeExpirar, useEntrar, validarEmail } from '@/features/auth'
import { useFecharJanela } from '@/hooks/useFecharJanela'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, raios } from '@/theme/tokens'

type CamposLogin = {
  email: string
  senha: string
}

export function Login() {
  const entrar = useEntrar()
  const fechar = useFecharJanela()

  // Caiu aqui porque a sessão expirou no meio do uso (ver QueryProvider)
  const [sessaoExpirada] = useState(sessaoAcabouDeExpirar)
  useEffect(() => limparSessaoExpirada(), [])

  const { control, handleSubmit, setFocus } = useForm<CamposLogin>({ defaultValues: { email: '', senha: '' } })

  const enviar = handleSubmit((campos) => {
    // Depois de entrar, volta para a tela de onde a pessoa veio
    entrar.mutate({ email: campos.email.trim(), senha: campos.senha }, { onSuccess: fechar })
  })

  return (
    <Tela semPadding contentContainerStyle={estilos.rolagem}>
      <View style={estilos.hero}>
        <Texto variante="tituloTela" cor="claro">
          Entrar na sua conta
        </Texto>
        <Texto cor="claroSuave">Acompanhe prazos, favoritos e o seu teste vocacional.</Texto>
      </View>

      <View style={estilos.form}>
        <Controller
          control={control}
          name="email"
          rules={{ validate: validarEmail }}
          render={({ field, fieldState }) => (
            <CampoTexto
              ref={field.ref}
              rotulo="E-mail"
              autoComplete="email"
              textContentType="emailAddress"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              onSubmitEditing={() => setFocus('senha')}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              erro={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="senha"
          rules={{ required: 'Informe sua senha' }}
          render={({ field, fieldState }) => (
            <CampoSenha
              ref={field.ref}
              rotulo="Senha"
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={() => void enviar()}
              acaoRotulo={
                <Link href={ROTAS.esqueciSenha} asChild>
                  <Pressable hitSlop={espacos.sm}>
                    <Texto variante="pequenoForte" cor="destaque">
                      Esqueci minha senha
                    </Texto>
                  </Pressable>
                </Link>
              }
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              erro={fieldState.error?.message}
            />
          )}
        />

        {sessaoExpirada && !entrar.isError ? (
          <View style={estilos.aviso} accessibilityLiveRegion="polite">
            <Texto variante="pequeno" cor="amareloEscuro">
              Sua sessão expirou. Entre de novo para continuar.
            </Texto>
          </View>
        ) : null}

        {/* Senha errada, sem internet, API fora do ar ou erro no servidor: a mensagem
            já vem pronta do ErroApi (lib/api/erros.ts) */}
        {entrar.isError ? <AvisoErro mensagem={entrar.error.message} /> : null}

        <Botao onPress={() => void enviar()} carregando={entrar.isPending} textoCarregando="Entrando…">
          Entrar
        </Botao>

        <View style={estilos.cadastro}>
          <Texto variante="pequeno" cor="secundario">
            Primeiro acesso?
          </Texto>
          <Pressable onPress={() => router.push(ROTAS.cadastro)} hitSlop={espacos.sm} accessibilityRole="link">
            <Texto variante="pequenoForte" cor="destaque">
              Criar conta
            </Texto>
          </Pressable>
        </View>
      </View>
    </Tela>
  )
}

const estilos = StyleSheet.create({
  rolagem: { flexGrow: 1, backgroundColor: cores.superficie },
  hero: {
    backgroundColor: cores.verdeFundo,
    paddingHorizontal: espacos.lg,
    paddingTop: espacos.sm,
    paddingBottom: espacos.xl,
    gap: espacos.sm,
  },
  form: { padding: espacos.lg, gap: espacos.md },
  aviso: { backgroundColor: cores.amareloSuave, borderRadius: raios.md, padding: espacos.md - 4 },
  cadastro: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: espacos.xs, marginTop: espacos.sm },
})
