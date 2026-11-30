import { Controller, useForm, useWatch } from 'react-hook-form'
import { StyleSheet, View } from 'react-native'
import { AvisoErro } from '@/components/ui/AvisoErro/AvisoErro'
import { Botao } from '@/components/ui/Botao/Botao'
import { CampoSenha } from '@/components/ui/CampoSenha/CampoSenha'
import { Janela } from '@/components/ui/Janela/Janela'
import { Texto } from '@/components/ui/Texto/Texto'
import { RequisitosSenha, useAlterarSenha, validarSenha } from '@/features/auth'
import { ErroApi } from '@/lib/api/erros'
import { espacos } from '@/theme/tokens'

type CamposSenha = {
  senhaAtual: string
  novaSenha: string
  confirmacao: string
}

const VAZIO: CamposSenha = { senhaAtual: '', novaSenha: '', confirmacao: '' }

type AlterarSenhaProps = {
  aberta: boolean
  // Logo depois de entrar pelo código do "esqueci minha senha": não pede a senha atual
  semSenhaAtual?: boolean
  onFechar: () => void
  onConcluir: () => void
}

export function AlterarSenha({ aberta, semSenhaAtual = false, onFechar, onConcluir }: AlterarSenhaProps) {
  const alterar = useAlterarSenha()
  const { control, handleSubmit, setError, reset } = useForm<CamposSenha>({ defaultValues: VAZIO })
  const novaSenha = useWatch({ control, name: 'novaSenha' })

  function fechar() {
    reset(VAZIO)
    alterar.reset()
    onFechar()
  }

  const salvar = handleSubmit((campos) => {
    alterar.mutate(
      semSenhaAtual ? { novaSenha: campos.novaSenha } : { senhaAtual: campos.senhaAtual, novaSenha: campos.novaSenha },
      {
        onSuccess: () => {
          reset(VAZIO)
          onConcluir()
        },
        // A API confere a senha atual e a regra da nova: a mensagem aparece no campo
        onError: (erro) => {
          const porCampo = erro instanceof ErroApi ? erro.campos : {}
          if (porCampo.senhaAtual) setError('senhaAtual', { message: porCampo.senhaAtual })
          if (porCampo.novaSenha) setError('novaSenha', { message: porCampo.novaSenha })
        },
      },
    )
  })

  const erroSemCampo =
    alterar.isError && !(alterar.error instanceof ErroApi && Object.keys(alterar.error.campos).length > 0)

  return (
    <Janela
      aberta={aberta}
      onFechar={fechar}
      titulo={semSenhaAtual ? 'Criar nova senha' : 'Alterar senha'}
      descricao={
        semSenhaAtual
          ? 'Você entrou com o código enviado ao seu e-mail. Crie uma senha nova para os próximos acessos.'
          : 'Confirme sua senha atual e escolha uma nova. Evite usar a mesma senha de outros sites.'
      }
      rodape={
        <Botao onPress={() => void salvar()} carregando={alterar.isPending} textoCarregando="Salvando…">
          Salvar nova senha
        </Botao>
      }
    >
      {!semSenhaAtual ? (
        <Controller
          control={control}
          name="senhaAtual"
          rules={{ required: 'Informe sua senha atual' }}
          render={({ field, fieldState }) => (
            <CampoSenha
              rotulo="Senha atual"
              autoComplete="current-password"
              textContentType="password"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              erro={fieldState.error?.message}
            />
          )}
        />
      ) : null}
      <Controller
        control={control}
        name="novaSenha"
        rules={{ validate: validarSenha }}
        render={({ field, fieldState }) => (
          <CampoSenha
            rotulo="Nova senha"
            autoComplete="new-password"
            textContentType="newPassword"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            erro={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="confirmacao"
        rules={{ validate: (valor, campos) => valor === campos.novaSenha || 'As senhas não são iguais' }}
        render={({ field, fieldState }) => (
          <CampoSenha
            rotulo="Confirme a nova senha"
            autoComplete="new-password"
            textContentType="newPassword"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            erro={fieldState.error?.message}
          />
        )}
      />
      <View style={estilos.requisitos}>
        <Texto variante="pequenoForte">A nova senha precisa ter:</Texto>
        <RequisitosSenha senha={novaSenha} />
      </View>
      {erroSemCampo ? <AvisoErro mensagem={alterar.error.message} /> : null}
    </Janela>
  )
}

const estilos = StyleSheet.create({
  requisitos: { gap: espacos.sm },
})
