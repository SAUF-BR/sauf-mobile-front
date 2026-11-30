import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { AvisoErro } from '@/components/ui/AvisoErro/AvisoErro'
import { Botao } from '@/components/ui/Botao/Botao'
import { Checkbox } from '@/components/ui/Checkbox/Checkbox'
import { EstadoConsulta } from '@/components/ui/EstadoConsulta/EstadoConsulta'
import { Texto } from '@/components/ui/Texto/Texto'
import {
  type AceiteDocumento,
  type DocumentoLegal,
  LeitorDocumentos,
  NOME_DOCUMENTO,
  useDocumentosVigentes,
} from '@/features/documentos'
import { cores, espacos } from '@/theme/tokens'

const chave = (documento: DocumentoLegal) => `${documento.tipo}@${documento.versao}`

type EtapaTermosProps = {
  criando: boolean
  erro: string | null
  onVoltar: () => void
  // As versões exatas que a tela mostrou vão para a API (D-93)
  onCriar: (aceites: AceiteDocumento[]) => void
}

// Etapa 2 do cadastro: os Termos de Uso e a Política de Privacidade vigentes, vindos da API,
// com um aceite para cada documento (como o próprio texto dos termos pede)
export function EtapaTermos({ criando, erro, onVoltar, onCriar }: EtapaTermosProps) {
  const consulta = useDocumentosVigentes()
  // Chave = tipo + versão: se o texto mudar (versão nova), o aceite antigo não vale
  const [aceitos, setAceitos] = useState<Record<string, boolean>>({})

  return (
    <View style={estilos.etapa}>
      <View style={estilos.cabecalho}>
        <Texto variante="tituloTela">Termos de uso e privacidade</Texto>
        <Texto cor="secundario">Leia os dois documentos e marque o aceite de cada um.</Texto>
      </View>

      <EstadoConsulta consultas={[consulta] as const} mensagemCarregando="Carregando os termos…" tituloErro="Não foi possível carregar os termos" compacto>
        {([documentos]) => {
          const todosAceitos = documentos.length > 0 && documentos.every((documento) => aceitos[chave(documento)])

          return (
            <>
              <LeitorDocumentos documentos={documentos} />

              <View style={estilos.rodape}>
                {documentos.map((documento) => (
                  <Checkbox
                    key={documento.tipo}
                    marcado={Boolean(aceitos[chave(documento)])}
                    onTrocar={(marcado) => setAceitos((atual) => ({ ...atual, [chave(documento)]: marcado }))}
                  >
                    <Texto variante="pequeno" style={estilos.flex}>
                      Li e aceito {documento.tipo === 'termos-uso' ? 'os' : 'a'}{' '}
                      <Texto variante="pequenoForte" cor="destaque">
                        {NOME_DOCUMENTO[documento.tipo]}
                      </Texto>{' '}
                      (versão {documento.versao}).
                    </Texto>
                  </Checkbox>
                ))}

                {erro ? <AvisoErro mensagem={erro} /> : null}

                <Botao
                  disabled={!todosAceitos}
                  carregando={criando}
                  textoCarregando="Criando conta…"
                  onPress={() => onCriar(documentos.map((documento) => ({ tipo: documento.tipo, versao: documento.versao })))}
                >
                  Aceitar e criar conta
                </Botao>
                <Botao variante="contorno" disabled={criando} onPress={onVoltar}>
                  Voltar
                </Botao>
              </View>
            </>
          )
        }}
      </EstadoConsulta>
    </View>
  )
}

const estilos = StyleSheet.create({
  etapa: { gap: espacos.md },
  cabecalho: { gap: espacos.sm },
  flex: { flex: 1 },
  rodape: {
    gap: espacos.md - 4,
    paddingTop: espacos.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: cores.borda,
  },
})
