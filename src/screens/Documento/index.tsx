import { Stack, useLocalSearchParams } from 'expo-router'
import { EstadoConsulta } from '@/components/ui/EstadoConsulta/EstadoConsulta'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import { LeitorDocumentos, NOME_DOCUMENTO, type TipoDocumento, useDocumentosVigentes } from '@/features/documentos'

function lerTipo(valor: string | undefined): TipoDocumento {
  return valor === 'politica-privacidade' ? 'politica-privacidade' : 'termos-uso'
}

// Termos de Uso ou Política de Privacidade (versão vigente), abertos a partir de Minha conta
export function Documento() {
  const { tipo: parametro } = useLocalSearchParams<{ tipo?: string }>()
  const tipo = lerTipo(parametro)
  const consulta = useDocumentosVigentes()

  return (
    <>
      <Stack.Screen options={{ title: NOME_DOCUMENTO[tipo] }} />
      <Tela>
        <EstadoConsulta consultas={[consulta] as const} mensagemCarregando="Carregando o documento…" tituloErro="Não foi possível carregar o documento">
          {([documentos]) => {
            const documento = documentos.filter((item) => item.tipo === tipo)
            return documento.length > 0 ? (
              <LeitorDocumentos documentos={documento} />
            ) : (
              <Texto cor="secundario">Documento indisponível no momento.</Texto>
            )
          }}
        </EstadoConsulta>
      </Tela>
    </>
  )
}
