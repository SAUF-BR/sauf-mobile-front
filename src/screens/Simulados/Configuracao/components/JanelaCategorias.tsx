import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Botao } from '@/components/ui/Botao/Botao'
import { Janela } from '@/components/ui/Janela/Janela'
import { Texto } from '@/components/ui/Texto/Texto'
import { type Area, NOME_AREA } from '@/features/simulados'
import { formatarInteiro } from '@/lib/utils'
import { cores, espacos, raios } from '@/theme/tokens'
import { type Quantidades, somar } from '../distribuicao'
import { CampoQuantidade } from './CampoQuantidade'

type JanelaCategoriasProps = {
  aberta: boolean
  areas: { id: Area; questoesDisponiveis: number }[]
  inicial: Quantidades
  limite: number
  descreverTempo: (questoes: number) => string
  onConfirmar: (quantidades: Quantidades) => void
  onFechar: () => void
}

export function JanelaCategorias({ aberta, onFechar, ...resto }: JanelaCategoriasProps) {
  return (
    <Janela
      aberta={aberta}
      onFechar={onFechar}
      titulo="Questões por categoria"
      descricao="Escolha quantas questões quer de cada categoria. O tamanho do simulado passa a ser a soma."
    >
      {aberta ? <Conteudo onFechar={onFechar} {...resto} /> : null}
    </Janela>
  )
}

function Conteudo({ areas, inicial, limite, descreverTempo, onConfirmar, onFechar }: Omit<JanelaCategoriasProps, 'aberta'>) {
  const [quantidades, setQuantidades] = useState<Quantidades>(() =>
    Object.fromEntries(areas.map((area) => [area.id, Math.min(inicial[area.id] ?? 0, area.questoesDisponiveis)])),
  )
  const total = somar(quantidades)
  const passou = total > limite

  let erro = ''
  if (total === 0) erro = 'Escolha ao menos 1 questão em alguma categoria.'
  else if (passou) erro = `O simulado pode ter até ${limite} questões. Tire ${total - limite} para continuar.`

  return (
    <>
      {areas.map((area) => (
        <CampoQuantidade
          key={area.id}
          rotulo={NOME_AREA[area.id]}
          valor={quantidades[area.id] ?? 0}
          minimo={0}
          maximo={Math.min(area.questoesDisponiveis, limite)}
          detalhe={`${formatarInteiro(area.questoesDisponiveis)} disponíveis`}
          onMudar={(valor) => setQuantidades((atual) => ({ ...atual, [area.id]: valor }))}
        />
      ))}

      <View style={[estilos.total, passou && estilos.totalPassou]} accessibilityLiveRegion="polite">
        <Texto variante="pequeno" cor="secundario">
          Total
        </Texto>
        <Texto variante="corpoForte" cor={passou ? 'erro' : 'padrao'}>
          {total} de até {limite} questões
        </Texto>
        {total > 0 ? (
          <Texto variante="pequeno" cor="secundario">
            cerca de {descreverTempo(total)}
          </Texto>
        ) : null}
      </View>
      {erro ? (
        <Texto variante="pequeno" cor="erro">
          {erro}
        </Texto>
      ) : null}

      <Botao
        disabled={erro !== ''}
        onPress={() => {
          onConfirmar(quantidades)
          onFechar()
        }}
      >
        Usar esta distribuição
      </Botao>
    </>
  )
}

const estilos = StyleSheet.create({
  total: { gap: 2, padding: espacos.md - 4, borderRadius: raios.md, backgroundColor: cores.creme },
  totalPassou: { backgroundColor: cores.erroSuave },
})
