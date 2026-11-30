import Slider from '@react-native-community/slider'
import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { Botao } from '@/components/ui/Botao/Botao'
import { Checkbox } from '@/components/ui/Checkbox/Checkbox'
import { Chip } from '@/components/ui/Chip/Chip'
import { Texto } from '@/components/ui/Texto/Texto'
import { useAreas, useCursos } from '@/features/cursos'
import { formatarInteiro } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos } from '@/theme/tokens'
import {
  contarFiltros,
  NOTA_CORTE_MAX,
  NOTA_CORTE_MIN,
  OPCOES_DURACAO,
  OPCOES_GRAU,
  OPCOES_MODALIDADE,
  paraApi,
  type ParametrosCursos,
} from './conteudo'

function Grupo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <View style={estilos.grupo}>
      <Texto variante="rotulo" cor="secundario">
        {titulo}
      </Texto>
      {children}
    </View>
  )
}

/**
 * Sheet nativo (formSheet) dos filtros. A escolha fica num rascunho e só vai para a lista
 * no "Ver N cursos"; o botão já mostra quantos cursos a escolha vai trazer.
 */
export function FiltrosCursos() {
  const atuais = useLocalSearchParams<ParametrosCursos>()
  const [rascunho, setRascunho] = useState<ParametrosCursos>(atuais)
  const areas = useAreas()
  const previa = useCursos(paraApi(rascunho))
  const totalPrevia = previa.data?.pages[0]?.totalElements

  function trocar(parcial: Partial<ParametrosCursos>) {
    setRascunho((atual) => ({ ...atual, ...parcial }))
  }

  function alternar<K extends 'area' | 'modalidade' | 'grau' | 'duracao'>(chave: K, valor: NonNullable<ParametrosCursos[K]>) {
    trocar({ [chave]: rascunho[chave] === valor ? undefined : valor } as Partial<ParametrosCursos>)
  }

  function aplicar() {
    router.dismissTo({ pathname: ROTAS.cursos, params: rascunho })
  }

  const notaCorte = rascunho.notaCorte ? Number(rascunho.notaCorte) : NOTA_CORTE_MAX

  return (
    <View style={estilos.raiz}>
      <View style={estilos.cabecalho}>
        <Texto variante="titulo">Filtros</Texto>
        {contarFiltros(rascunho) > 0 ? (
          <Botao
            variante="fantasma"
            tamanho="pequeno"
            larguraTotal={false}
            onPress={() => setRascunho({ busca: rascunho.busca, ordem: rascunho.ordem })}
          >
            {`Limpar (${contarFiltros(rascunho)})`}
          </Botao>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={estilos.conteudo}>
        <Grupo titulo="Área de estudo">
          {areas.data?.map((area) => (
            <Checkbox key={area.id} marcado={rascunho.area === area.id} onTrocar={() => alternar('area', area.id)}>
              <View style={estilos.linhaOpcao}>
                <Texto>{area.nome}</Texto>
                <Texto variante="pequeno" cor="secundario">
                  {formatarInteiro(area.totalCursos)}
                </Texto>
              </View>
            </Checkbox>
          ))}
          {areas.isError ? (
            <Texto variante="pequeno" cor="erro">
              Não foi possível carregar as áreas.
            </Texto>
          ) : null}
        </Grupo>

        <Grupo titulo="Modalidade">
          {OPCOES_MODALIDADE.map((opcao) => (
            <Checkbox
              key={opcao.valor}
              marcado={rascunho.modalidade === opcao.valor}
              onTrocar={() => alternar('modalidade', opcao.valor)}
            >
              <Texto>{opcao.rotulo}</Texto>
            </Checkbox>
          ))}
        </Grupo>

        <Grupo titulo="Nota de corte no SISU">
          <Slider
            minimumValue={NOTA_CORTE_MIN}
            maximumValue={NOTA_CORTE_MAX}
            step={10}
            value={notaCorte}
            onSlidingComplete={(valor) => trocar({ notaCorte: valor >= NOTA_CORTE_MAX ? undefined : String(valor) })}
            minimumTrackTintColor={cores.verde}
            maximumTrackTintColor={cores.borda}
            thumbTintColor={cores.verde}
            accessibilityLabel="Nota de corte máxima"
          />
          <View style={estilos.linhaOpcao}>
            <Texto variante="pequeno" cor="secundario">
              {NOTA_CORTE_MIN}
            </Texto>
            <Texto variante="pequenoForte">{rascunho.notaCorte ? `até ${rascunho.notaCorte}` : 'Qualquer nota'}</Texto>
          </View>
        </Grupo>

        <Grupo titulo="Duração">
          <View style={estilos.chips}>
            {OPCOES_DURACAO.map((opcao) => (
              <Chip key={opcao.valor} selecionado={rascunho.duracao === opcao.valor} onPress={() => alternar('duracao', opcao.valor)}>
                {opcao.rotulo}
              </Chip>
            ))}
          </View>
        </Grupo>

        <Grupo titulo="Grau">
          <View style={estilos.chips}>
            {OPCOES_GRAU.map((opcao) => (
              <Chip key={opcao.valor} selecionado={rascunho.grau === opcao.valor} onPress={() => alternar('grau', opcao.valor)}>
                {opcao.rotulo}
              </Chip>
            ))}
          </View>
        </Grupo>
      </ScrollView>

      <View style={estilos.rodape}>
        <View style={estilos.botao}>
          <Botao variante="contorno" onPress={() => router.back()}>
            Cancelar
          </Botao>
        </View>
        <View style={[estilos.botao, estilos.botaoPrincipal]}>
          <Botao onPress={aplicar} carregando={previa.isFetching && totalPrevia === undefined}>
            {totalPrevia !== undefined ? `Ver ${formatarInteiro(totalPrevia)} cursos` : 'Ver cursos'}
          </Botao>
        </View>
      </View>
    </View>
  )
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: cores.superficie },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: espacos.md,
    paddingTop: espacos.lg,
    paddingBottom: espacos.sm,
  },
  conteudo: { padding: espacos.md, gap: espacos.lg },
  grupo: { gap: espacos.md - 4 },
  linhaOpcao: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacos.sm },
  rodape: {
    flexDirection: 'row',
    gap: espacos.md - 4,
    padding: espacos.md,
    paddingBottom: espacos.lg,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },
  botao: { flex: 1 },
  botaoPrincipal: { flex: 1.6 },
})
