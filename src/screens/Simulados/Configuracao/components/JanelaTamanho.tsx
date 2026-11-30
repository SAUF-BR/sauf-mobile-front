import { useState } from 'react'
import { Botao } from '@/components/ui/Botao/Botao'
import { Janela } from '@/components/ui/Janela/Janela'
import { Texto } from '@/components/ui/Texto/Texto'
import { CampoQuantidade } from './CampoQuantidade'

type JanelaTamanhoProps = {
  aberta: boolean
  inicial: number
  // Menor entre o limite da API e o que cabe nas categorias marcadas
  maximo: number
  limite: number
  descreverTempo: (questoes: number) => string
  onConfirmar: (questoes: number) => void
  onFechar: () => void
}

export function JanelaTamanho({ aberta, onFechar, ...resto }: JanelaTamanhoProps) {
  return (
    <Janela
      aberta={aberta}
      onFechar={onFechar}
      titulo="Tamanho personalizado"
      descricao="Escolha quantas questões o simulado vai ter. Elas são divididas entre as categorias marcadas."
    >
      {/* Montado só com a janela aberta: cada abertura começa do valor atual */}
      {aberta ? <Conteudo onFechar={onFechar} {...resto} /> : null}
    </Janela>
  )
}

function Conteudo({ inicial, maximo, limite, descreverTempo, onConfirmar, onFechar }: Omit<JanelaTamanhoProps, 'aberta'>) {
  const [questoes, setQuestoes] = useState(Math.min(Math.max(inicial, 1), Math.max(maximo, 1)))
  const semEspaco = maximo < 1

  return (
    <>
      <CampoQuantidade
        rotulo="Número de questões"
        valor={questoes}
        minimo={1}
        maximo={Math.max(maximo, 1)}
        detalhe={`De 1 a ${maximo}. Cerca de ${descreverTempo(questoes)}.`}
        onMudar={setQuestoes}
      />
      {!semEspaco && maximo < limite ? (
        <Texto variante="pequeno" cor="secundario">
          Com as categorias marcadas, cabem até {maximo} questões sem repetir. Para chegar a {limite}, marque mais
          categorias.
        </Texto>
      ) : null}
      {semEspaco ? (
        <Texto variante="pequeno" cor="erro">
          Marque ao menos uma categoria antes de escolher o tamanho.
        </Texto>
      ) : null}
      <Botao
        disabled={semEspaco}
        onPress={() => {
          onConfirmar(questoes)
          onFechar()
        }}
      >
        Usar {questoes} {questoes === 1 ? 'questão' : 'questões'}
      </Botao>
    </>
  )
}
