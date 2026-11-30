import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Abas } from '@/components/ui/Abas/Abas'
import { TextoMarkdown } from '@/components/ui/TextoMarkdown/TextoMarkdown'
import { Texto } from '@/components/ui/Texto/Texto'
import { espacos } from '@/theme/tokens'
import type { DocumentoLegal, TipoDocumento } from '../../types'
import { descreverDocumento, NOME_DOCUMENTO } from '../../utils'

type LeitorDocumentosProps = {
  documentos: DocumentoLegal[]
}

// Abas com os documentos legais (quando há mais de um) e o texto formatado em Markdown
export function LeitorDocumentos({ documentos }: LeitorDocumentosProps) {
  const [aberto, setAberto] = useState<TipoDocumento>()
  const documento = documentos.find((item) => item.tipo === aberto) ?? documentos[0]

  if (!documento) return null

  return (
    <View style={estilos.leitor}>
      {documentos.length > 1 ? (
        <Abas
          abas={documentos.map((item) => ({ valor: item.tipo, rotulo: NOME_DOCUMENTO[item.tipo] }))}
          ativa={documento.tipo}
          onTrocar={setAberto}
        />
      ) : null}
      <Texto variante="pequeno" cor="secundario">
        {descreverDocumento(documento)}
      </Texto>
      <TextoMarkdown conteudo={documento.conteudo} />
    </View>
  )
}

const estilos = StyleSheet.create({
  leitor: { gap: espacos.sm },
})
