import { Controller, useForm } from 'react-hook-form'
import { AvisoErro } from '@/components/ui/AvisoErro/AvisoErro'
import { Botao } from '@/components/ui/Botao/Botao'
import { CampoTexto } from '@/components/ui/CampoTexto/CampoTexto'
import { Janela } from '@/components/ui/Janela/Janela'
import { Texto } from '@/components/ui/Texto/Texto'
import { converterNotaEnem, useAtualizarPerfil, type UsuarioAtual, validarNotaEnem } from '@/features/auth'
import { ErroApi } from '@/lib/api/erros'
import { formatarNumero } from '@/lib/utils'

// A nota fica como texto no formulário para aceitar vírgula ("698,0");
// a conversão para número acontece só no envio (igual ao web)
type CamposPerfil = {
  nome: string
  notaEnem: string
}

type EditarPerfilProps = {
  usuario: UsuarioAtual
  aberta: boolean
  onFechar: () => void
}

function valoresIniciais(usuario: UsuarioAtual): CamposPerfil {
  return { nome: usuario.nome, notaEnem: usuario.notaEnem === null ? '' : formatarNumero(usuario.notaEnem) }
}

export function EditarPerfil({ usuario, aberta, onFechar }: EditarPerfilProps) {
  const atualizarPerfil = useAtualizarPerfil()
  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { isDirty },
  } = useForm<CamposPerfil>({ values: valoresIniciais(usuario) })

  function fechar() {
    reset(valoresIniciais(usuario))
    atualizarPerfil.reset()
    onFechar()
  }

  const salvar = handleSubmit((campos) => {
    atualizarPerfil.mutate(
      { nome: campos.nome.trim(), notaEnem: converterNotaEnem(campos.notaEnem) },
      {
        onSuccess: onFechar,
        // A API repete as regras da tela; se recusar um campo, a mensagem aparece nele
        onError: (erro) => {
          const porCampo = erro instanceof ErroApi ? erro.campos : {}
          if (porCampo.nome) setError('nome', { message: porCampo.nome })
          if (porCampo.notaEnem) setError('notaEnem', { message: porCampo.notaEnem })
        },
      },
    )
  })

  return (
    <Janela
      aberta={aberta}
      onFechar={fechar}
      titulo="Editar perfil"
      rodape={
        <Botao onPress={() => void salvar()} disabled={!isDirty} carregando={atualizarPerfil.isPending} textoCarregando="Salvando…">
          Salvar alterações
        </Botao>
      }
    >
      <Controller
        control={control}
        name="nome"
        rules={{ validate: (nome) => nome.trim().length >= 3 || 'Informe seu nome completo' }}
        render={({ field, fieldState }) => (
          <CampoTexto
            rotulo="Nome completo"
            autoComplete="name"
            textContentType="name"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            erro={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="notaEnem"
        rules={{ validate: validarNotaEnem }}
        render={({ field, fieldState }) => (
          <CampoTexto
            rotulo="Nota do ENEM (opcional)"
            placeholder="Ex.: 698,0"
            keyboardType="decimal-pad"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            erro={fieldState.error?.message}
          />
        )}
      />
      <Texto variante="pequeno" cor="secundario">
        Usamos sua nota só para estimar a sua chance nos cursos favoritos. O e-mail da conta não pode ser alterado.
      </Texto>
      {atualizarPerfil.isError && !(atualizarPerfil.error instanceof ErroApi && Object.keys(atualizarPerfil.error.campos).length > 0) ? (
        <AvisoErro mensagem={atualizarPerfil.error.message} />
      ) : null}
    </Janela>
  )
}
