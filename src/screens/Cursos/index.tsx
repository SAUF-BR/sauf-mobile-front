import { FlashList } from '@shopify/flash-list'
import { router, useLocalSearchParams } from 'expo-router'
import { ChevronDown, Search, X } from 'lucide-react-native'
import { useCallback, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { CampoTexto } from '@/components/ui/CampoTexto/CampoTexto'
import { Carregando } from '@/components/ui/Carregando/Carregando'
import { Chip } from '@/components/ui/Chip/Chip'
import { EstadoErro } from '@/components/ui/EstadoErro/EstadoErro'
import { Texto } from '@/components/ui/Texto/Texto'
import { CursoCard, useAreas, useCursos, useTotalCursos, type Curso } from '@/features/cursos'
import { FavoritarCurso } from '@/features/favoritos'
import { useTodasUniversidades } from '@/features/universidades'
import { escolherOpcao, formatarInteiro } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos } from '@/theme/tokens'
import {
  contarFiltros,
  OPCOES_DURACAO,
  OPCOES_GRAU,
  OPCOES_MODALIDADE,
  OPCOES_ORDEM,
  paraApi,
  type ParametrosCursos,
} from './conteudo'

// Fora do componente: a lista não recria a função a cada render (list-performance-function-references)
function renderizarCurso({ item }: { item: Curso }) {
  return <CursoCard curso={item} acao={<FavoritarCurso curso={item} />} />
}

function Separador() {
  return <View style={estilos.separador} />
}

export function Cursos() {
  const parametros = useLocalSearchParams<ParametrosCursos>()
  const [termo, setTermo] = useState(parametros.busca ?? '')
  const lista = useCursos(paraApi(parametros))
  const total = useTotalCursos()
  const areas = useAreas()
  const universidades = useTodasUniversidades()

  const resultados = lista.data?.pages.flatMap((pagina) => pagina.content) ?? []
  const totalResultados = lista.data?.pages[0]?.totalElements ?? 0
  const totalFiltros = contarFiltros(parametros)
  const ordemAtual = OPCOES_ORDEM.find((opcao) => opcao.valor === parametros.ordem) ?? OPCOES_ORDEM[0]

  const trocar = useCallback((novos: Partial<ParametrosCursos>) => router.setParams(novos), [])

  function escolherOrdem() {
    escolherOpcao('Ordenar por', OPCOES_ORDEM, (ordem) => trocar({ ordem: ordem === 'relevancia' ? undefined : ordem }))
  }

  // Um chip por filtro ativo, com o X para tirar só ele
  const chips: { id: string; rotulo: string; remover: () => void }[] = []
  if (parametros.universidade) {
    const escolhida = universidades.data?.find((item) => item.id === parametros.universidade)
    chips.push({ id: 'universidade', rotulo: escolhida?.sigla ?? escolhida?.nome ?? 'Universidade', remover: () => trocar({ universidade: undefined }) })
  }
  if (parametros.area) {
    const area = areas.data?.find((item) => item.id === parametros.area)
    chips.push({ id: 'area', rotulo: area?.nome ?? 'Área', remover: () => trocar({ area: undefined }) })
  }
  if (parametros.modalidade) {
    const rotulo = OPCOES_MODALIDADE.find((opcao) => opcao.valor === parametros.modalidade)?.rotulo ?? ''
    chips.push({ id: 'modalidade', rotulo, remover: () => trocar({ modalidade: undefined }) })
  }
  if (parametros.grau) {
    const rotulo = OPCOES_GRAU.find((opcao) => opcao.valor === parametros.grau)?.rotulo ?? ''
    chips.push({ id: 'grau', rotulo, remover: () => trocar({ grau: undefined }) })
  }
  if (parametros.duracao) {
    const rotulo = OPCOES_DURACAO.find((opcao) => opcao.valor === parametros.duracao)?.rotulo ?? ''
    chips.push({ id: 'duracao', rotulo, remover: () => trocar({ duracao: undefined }) })
  }
  if (parametros.notaCorte) {
    chips.push({ id: 'notaCorte', rotulo: `Corte até ${parametros.notaCorte}`, remover: () => trocar({ notaCorte: undefined }) })
  }

  const cabecalho = (
    <View style={estilos.cabecalho}>
      <Texto variante="tituloTela" accessibilityRole="header">
        Cursos
      </Texto>
      <Texto variante="pequeno" cor="secundario">
        <Texto variante="pequenoForte">{formatarInteiro(total.data ?? 0)} cursos</Texto>
        {totalFiltros > 0 || parametros.busca ? ` · ${formatarInteiro(totalResultados)} com a busca e os filtros` : ''}
      </Texto>

      <CampoTexto
        value={termo}
        onChangeText={setTermo}
        placeholder="Busque por nome do curso"
        accessibilityLabel="Buscar curso por nome"
        returnKeyType="search"
        onSubmitEditing={() => trocar({ busca: termo.trim() || undefined })}
        esquerda={<Search size={16} color={cores.cinza} />}
        direita={
          termo ? (
            <Pressable
              onPress={() => {
                setTermo('')
                trocar({ busca: undefined })
              }}
              accessibilityLabel="Limpar busca"
              hitSlop={espacos.sm}
            >
              <X size={16} color={cores.cinza} />
            </Pressable>
          ) : null
        }
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.chips}>
        <Chip
          selecionado
          contador={totalFiltros || undefined}
          onPress={() => router.push({ pathname: ROTAS.filtrosCursos, params: parametros })}
        >
          Filtros
        </Chip>
        {chips.map((chip) => (
          <Chip key={chip.id} onPress={chip.remover} iconeDireita={<X size={14} color={cores.textoSecundario} />}>
            {chip.rotulo}
          </Chip>
        ))}
      </ScrollView>

      <Pressable onPress={escolherOrdem} style={estilos.ordem} accessibilityRole="button" accessibilityLabel={`Ordenar por ${ordemAtual.rotulo}`}>
        <Texto variante="pequeno" cor="secundario">
          Ordenar: <Texto variante="pequenoForte">{ordemAtual.rotulo}</Texto>
        </Texto>
        <ChevronDown size={14} color={cores.textoSecundario} />
      </Pressable>
    </View>
  )

  function renderizarVazio() {
    if (lista.isPending) return <Carregando mensagem="Carregando cursos…" />
    if (lista.isError) {
      return (
        <EstadoErro
          titulo="Não foi possível carregar os cursos"
          descricao={lista.error.message}
          onTentarDeNovo={() => void lista.refetch()}
          tentando={lista.isFetching}
        />
      )
    }
    return (
      <Texto cor="secundario" centro style={estilos.vazio}>
        Nenhum curso encontrado. Tente outro nome ou remova alguns filtros.
      </Texto>
    )
  }

  return (
    <View style={estilos.raiz}>
      <FlashList
        data={resultados}
        keyExtractor={(curso) => curso.id}
        renderItem={renderizarCurso}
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
        style={lista.isPlaceholderData ? estilos.atualizando : undefined}
      />
    </View>
  )
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { paddingHorizontal: espacos.md, paddingBottom: espacos.xl },
  cabecalho: { gap: espacos.md - 4, paddingVertical: espacos.md },
  chips: { gap: espacos.sm },
  ordem: { flexDirection: 'row', alignItems: 'center', gap: espacos.xs, alignSelf: 'flex-start' },
  separador: { height: espacos.md },
  vazio: { paddingVertical: espacos.xl },
  rodape: { paddingVertical: espacos.lg },
  atualizando: { opacity: 0.6 },
})
