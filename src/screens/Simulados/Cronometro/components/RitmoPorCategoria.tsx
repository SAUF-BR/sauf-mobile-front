import { StyleSheet, View } from 'react-native'
import { Texto } from '@/components/ui/Texto/Texto'
import { type Area, NOME_AREA } from '@/features/simulados'
import { cores, espacos } from '@/theme/tokens'
import { Painel } from '../../compartilhados/Painel'
import { formatarMinutosSegundos } from '../../compartilhados/conteudo'
import type { RitmoCategoria } from '../conteudo'

// A API manda o id da área ('lc', 'mt'...)
const nomeCategoria = (categoria: string) => NOME_AREA[categoria as Area] ?? categoria

export function RitmoPorCategoria({ categorias }: { categorias: RitmoCategoria[] }) {
  const ordenadas = [...categorias].sort((a, b) => b.segundosPorQuestao - a.segundosPorQuestao)
  const maisLenta = ordenadas[0]
  const maisRapida = ordenadas[ordenadas.length - 1]
  const comparar = ordenadas.length > 1

  return (
    <Painel titulo="Ritmo por categoria">
      {ordenadas.length === 0 || !maisLenta || !maisRapida ? (
        <Texto variante="pequeno" cor="secundario">
          Ainda não há tempo registrado por categoria.
        </Texto>
      ) : (
        <View>
          {ordenadas.map((item, indice) => (
            <View key={item.categoria} style={[estilos.item, indice > 0 && estilos.divisor]}>
              <Texto variante="corpo">{nomeCategoria(item.categoria)}</Texto>
              <Texto variante="corpoForte" style={comparar && item === maisLenta ? estilos.lenta : undefined}>
                {formatarMinutosSegundos(item.segundosPorQuestao)}
              </Texto>
            </View>
          ))}

          {comparar && (
            <Texto variante="pequeno" cor="secundario" style={estilos.insight}>
              {nomeCategoria(maisLenta.categoria)} consome{' '}
              {formatarMinutosSegundos(maisLenta.segundosPorQuestao - maisRapida.segundosPorQuestao)} mais que{' '}
              {nomeCategoria(maisRapida.categoria)} por questão.
            </Texto>
          )}
        </View>
      )}
    </Painel>
  )
}

const estilos = StyleSheet.create({
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: espacos.sm + 2,
  },
  divisor: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: cores.borda,
  },
  lenta: { color: cores.erro },
  insight: { marginTop: espacos.sm },
})
