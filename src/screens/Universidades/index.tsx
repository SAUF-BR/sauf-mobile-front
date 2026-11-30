import { FlashList } from '@shopify/flash-list'
import { Search } from 'lucide-react-native'
import { useCallback, useState } from 'react'
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native'
import { AvisoErro } from '@/components/ui/AvisoErro/AvisoErro'
import { CampoTexto } from '@/components/ui/CampoTexto/CampoTexto'
import { Carregando } from '@/components/ui/Carregando/Carregando'
import { Chip } from '@/components/ui/Chip/Chip'
import { EstadoErro } from '@/components/ui/EstadoErro/EstadoErro'
import { Texto } from '@/components/ui/Texto/Texto'
import { useFavoritarUniversidade } from '@/features/favoritos'
import {
  useContagensUniversidades,
  useUniversidades,
  type FiltrosUniversidadesApi,
  type TipoUniversidade,
  type UniversidadeListagemApi,
} from '@/features/universidades'
import { formatarInteiro } from '@/lib/utils'
import { cores, espacos } from '@/theme/tokens'
import { CardUniversidade } from './components/CardUniversidade'

function Separador() {
  return <View style={estilos.separador} />
}

function alternarItem<T>(lista: T[] = [], item: T) {
  return lista.includes(item) ? lista.filter((atual) => atual !== item) : [...lista, item]
}

export function Universidades() {
  const [termo, setTermo] = useState('')
  const [filtros, setFiltros] = useState<FiltrosUniversidadesApi>({})
  const lista = useUniversidades(filtros)
  const total = useContagensUniversidades({})
  const favoritos = useFavoritarUniversidade()
  const { ehFavorita, alternarFavorita } = favoritos

  const resultados = lista.data?.pages.flatMap((pagina) => pagina.content) ?? []
  const totalInstituicoes = total.data ? total.data.tipo.publica + total.data.tipo.privada : undefined
  const totalResultados = lista.data?.pages[0]?.totalElements ?? 0

  function alternarTipo(tipo: TipoUniversidade) {
    setFiltros((atual) => ({ ...atual, tipos: alternarItem(atual.tipos, tipo) }))
  }

  const renderizarUniversidade = useCallback(
    ({ item }: { item: UniversidadeListagemApi }) => (
      <CardUniversidade universidade={item} favorita={ehFavorita(item.id)} onAlternarFavorita={alternarFavorita} />
    ),
    [ehFavorita, alternarFavorita],
  )

  const cabecalho = (
    <View style={estilos.cabecalho}>
      <Texto variante="pequeno" cor="secundario">
        Início / Universidades
      </Texto>
      <Texto variante="tituloTela" accessibilityRole="header">
        Universidades
      </Texto>
      <Texto variante="pequeno" cor="secundario">
        <Texto variante="pequenoForte">{formatarInteiro(totalInstituicoes ?? 0)} instituições</Texto>
        {lista.data && Object.keys(filtros).length > 0 ? ` · ${formatarInteiro(totalResultados)} com os filtros` : ''}
      </Texto>

      <CampoTexto
        value={termo}
        onChangeText={setTermo}
        placeholder="Busque por nome da universidade"
        accessibilityLabel="Buscar universidade por nome"
        returnKeyType="search"
        onSubmitEditing={() => setFiltros((atual) => ({ ...atual, busca: termo.trim() || undefined }))}
        esquerda={<Search size={16} color={cores.cinza} />}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.chips}>
        <Chip selecionado={filtros.tipos?.includes('publica')} onPress={() => alternarTipo('publica')}>
          Públicas
        </Chip>
        <Chip selecionado={filtros.tipos?.includes('privada')} onPress={() => alternarTipo('privada')}>
          Privadas
        </Chip>
        <Chip
          selecionado={filtros.notaMec === '4-5'}
          onPress={() => setFiltros((atual) => ({ ...atual, notaMec: atual.notaMec === '4-5' ? undefined : '4-5' }))}
        >
          Nota MEC 4+
        </Chip>
        <Chip
          selecionado={filtros.modalidades?.includes('ead')}
          onPress={() => setFiltros((atual) => ({ ...atual, modalidades: alternarItem(atual.modalidades, 'ead') }))}
        >
          Com EaD
        </Chip>
      </ScrollView>

      {favoritos.erro ? <AvisoErro mensagem={`Não foi possível atualizar seus favoritos. ${favoritos.erro}`} /> : null}
    </View>
  )

  function renderizarVazio() {
    if (lista.isPending) return <Carregando mensagem="Carregando universidades…" />
    if (lista.isError) {
      return (
        <EstadoErro
          titulo="Não foi possível carregar as universidades"
          descricao={lista.error.message}
          onTentarDeNovo={() => void lista.refetch()}
          tentando={lista.isFetching}
        />
      )
    }
    return (
      <Texto cor="secundario" centro style={estilos.vazio}>
        Nenhuma universidade encontrada. Tente outro nome ou remova alguns filtros.
      </Texto>
    )
  }

  return (
    <View style={estilos.raiz}>
      <FlashList
        data={resultados}
        keyExtractor={(universidade) => universidade.id}
        renderItem={renderizarUniversidade}
        extraData={favoritos}
        ItemSeparatorComponent={Separador}
        ListHeaderComponent={cabecalho}
        ListEmptyComponent={renderizarVazio()}
        ListFooterComponent={lista.isFetchingNextPage ? <ActivityIndicator color={cores.verde} style={estilos.rodape} /> : null}
        onEndReached={() => {
          if (lista.hasNextPage && !lista.isFetchingNextPage) void lista.fetchNextPage()
        }}
        onEndReachedThreshold={0.5}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={estilos.conteudo}
      />
    </View>
  )
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { paddingHorizontal: espacos.md, paddingBottom: espacos.xl },
  cabecalho: { gap: espacos.md - 4, paddingVertical: espacos.md },
  chips: { gap: espacos.sm },
  separador: { height: espacos.md - 4 },
  vazio: { paddingVertical: espacos.xl },
  rodape: { paddingVertical: espacos.lg },
})
