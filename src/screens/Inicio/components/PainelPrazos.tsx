import { StyleSheet, View } from 'react-native'
import { Card } from '@/components/ui/Card/Card'
import { Esqueleto } from '@/components/ui/Esqueleto/Esqueleto'
import { EstadoErro } from '@/components/ui/EstadoErro/EstadoErro'
import { Secao } from '@/components/ui/Secao/Secao'
import { Texto } from '@/components/ui/Texto/Texto'
import { useProximosPrazos } from '@/features/calendario'
import { formatarDiaMes } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, raios } from '@/theme/tokens'

export function PainelPrazos() {
  const consulta = useProximosPrazos()
  const prazos = consulta.data

  return (
    <Secao titulo="Próximos prazos" acao={{ rotulo: 'Ver todos', href: ROTAS.calendario }}>
      <Card semPadding>
        {consulta.isError && !prazos ? (
          <EstadoErro
            compacto
            titulo="Não foi possível carregar os prazos"
            onTentarDeNovo={() => void consulta.refetch()}
            tentando={consulta.isFetching}
          />
        ) : null}

        {consulta.isPending
          ? [0, 1, 2].map((indice) => (
              <View key={indice} style={[estilos.item, indice > 0 && estilos.divisor]}>
                <Esqueleto largura={44} altura={44} raio={raios.md} />
                <View style={estilos.info}>
                  <Esqueleto largura="70%" />
                  <Esqueleto largura="40%" altura={12} />
                </View>
              </View>
            ))
          : null}

        {prazos?.length === 0 ? (
          <Texto cor="secundario" style={estilos.vazio}>
            Nenhum prazo próximo por enquanto.
          </Texto>
        ) : null}

        {prazos?.map((prazo, indice) => {
          const { dia, mes } = formatarDiaMes(prazo.data)

          return (
            <View key={prazo.id} style={[estilos.item, indice > 0 && estilos.divisor]}>
              <View style={estilos.data}>
                <Texto variante="corpoForte">{dia}</Texto>
                <Texto variante="rotulo" cor="secundario" style={estilos.mes}>
                  {mes}
                </Texto>
              </View>
              <View style={estilos.info}>
                <Texto variante="corpoForte">{prazo.titulo}</Texto>
                <Texto variante="pequeno" cor="secundario">
                  {prazo.descricao}
                </Texto>
              </View>
            </View>
          )
        })}
      </Card>
    </Secao>
  )
}

const estilos = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: espacos.md - 4, padding: espacos.md - 4 },
  divisor: { borderTopWidth: 1, borderTopColor: cores.borda },
  data: {
    width: 46,
    height: 46,
    borderRadius: raios.md,
    backgroundColor: cores.creme,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mes: { fontSize: 9 },
  info: { flex: 1, gap: 2 },
  vazio: { padding: espacos.md },
})
