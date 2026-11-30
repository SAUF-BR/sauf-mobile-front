import { type Control, Controller, type UseFormSetFocus, useWatch } from 'react-hook-form'
import { Pressable, StyleSheet, View } from 'react-native'
import { AvisoErro } from '@/components/ui/AvisoErro/AvisoErro'
import { Botao } from '@/components/ui/Botao/Botao'
import { CampoSenha } from '@/components/ui/CampoSenha/CampoSenha'
import { CampoTexto } from '@/components/ui/CampoTexto/CampoTexto'
import { Texto } from '@/components/ui/Texto/Texto'
import { RequisitosSenha, validarEmail, validarSenha } from '@/features/auth'
import { espacos } from '@/theme/tokens'

export type CamposCadastro = {
  nome: string
  email: string
  senha: string
}

type EtapaDadosProps = {
  control: Control<CamposCadastro>
  setFocus: UseFormSetFocus<CamposCadastro>
  // Conferindo se o e-mail já tem conta (antes da etapa dos termos)
  conferindo: boolean
  // Falha ao conferir (conexão ou servidor)
  erro: string | null
  onContinuar: () => void
  onEntrar: () => void
}

export function EtapaDados({ control, setFocus, conferindo, erro, onContinuar, onEntrar }: EtapaDadosProps) {
  // Acompanha a senha digitada para marcar os requisitos na hora
  const senha = useWatch({ control, name: 'senha' })

  return (
    <View style={estilos.etapa}>
      <View style={estilos.cabecalho}>
        <Texto variante="tituloTela">Criar sua conta</Texto>
        <Texto cor="secundario">Leva menos de um minuto. Usamos seus dados só para personalizar as recomendações.</Texto>
      </View>

      <Controller
        control={control}
        name="nome"
        rules={{ validate: (nome) => nome.trim().length >= 3 || 'Informe seu nome completo' }}
        render={({ field, fieldState }) => (
          <CampoTexto
            ref={field.ref}
            rotulo="Nome completo"
            autoComplete="name"
            textContentType="name"
            autoCapitalize="words"
            returnKeyType="next"
            onSubmitEditing={() => setFocus('email')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            erro={fieldState.error?.message}
          />
        )}
      />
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
        rules={{ validate: validarSenha }}
        render={({ field, fieldState }) => (
          <CampoSenha
            ref={field.ref}
            rotulo="Senha"
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="next"
            onSubmitEditing={onContinuar}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            erro={fieldState.error?.message}
          />
        )}
      />
      {/* Os requisitos ficam sempre à vista e são marcados conforme a pessoa digita */}
      <RequisitosSenha senha={senha} />

      {erro ? <AvisoErro mensagem={erro} /> : null}

      <Botao onPress={onContinuar} carregando={conferindo} textoCarregando="Conferindo…">
        Continuar
      </Botao>

      <View style={estilos.entrar}>
        <Texto variante="pequeno" cor="secundario">
          Já tem conta?
        </Texto>
        <Pressable onPress={onEntrar} hitSlop={espacos.sm} accessibilityRole="link">
          <Texto variante="pequenoForte" cor="destaque">
            Entrar
          </Texto>
        </Pressable>
      </View>
    </View>
  )
}

const estilos = StyleSheet.create({
  etapa: { gap: espacos.md },
  cabecalho: { gap: espacos.sm, marginBottom: espacos.sm },
  entrar: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: espacos.xs },
})
