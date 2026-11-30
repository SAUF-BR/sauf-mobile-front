import { router } from 'expo-router'
import { ChevronDown, ClipboardList } from 'lucide-react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Botao } from '@/components/ui/Botao/Botao'
import { Card } from '@/components/ui/Card/Card'
import { Chip } from '@/components/ui/Chip/Chip'
import { EstadoConsulta } from '@/components/ui/EstadoConsulta/EstadoConsulta'
import { Secao } from '@/components/ui/Secao/Secao'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import { NOME_AREA, type OrdemSimulados, useResumoSimulados, useSimulados } from '@/features/simulados'
import { escolherOpcao, formatarPorcentagem } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, raios } from '@/theme/tokens'
import { CabecalhoSimulados } from './compartilhados/CabecalhoSimulados'
import { StatCard } from './compartilhados/StatCard'
import { SimuladoCard } from './components/SimuladoCard'

const POR_PAGINA = 12

const OPCOES_ORDEM: { valor: OrdemSimulados; rotulo: string }[] = [
  { valor: 'recente', rotulo: 'Mais recente' },
  { valor: 'antigo', rotulo: 'Mais antigo' },
  { valor: 'maior_nota', rotulo: 'Maior nota' },
  { valor: 'menor_nota', rotulo: 'Menor nota' },
]

const criarSimulado = () => router.push(ROTAS.simuladosConfiguracao)

export function Simulados() {
  const [ordem, setOrdem] = useState<OrdemSimulados>('recente')
  const [pagina, setPagina] = useState(0)

  const resumo = useResumoSimulados()
  const simulados = useSimulados({ ordem, page: pagina, size: POR_PAGINA })
  // Sem nenhum simulado, o estado vazio já convida a criar; o banner do rodapé sairia repetido
  const semSimulados = simulados.data?.totalElements === 0
  const rotuloOrdem = OPCOES_ORDEM.find((opcao) => opcao.valor === ordem)?.rotulo

  function atualizar() {
    void resumo.refetch()
    void simulados.refetch()
  }

  return (
    <Tela semPadding atualizando={resumo.isRefetching || simulados.isRefetching} onAtualizar={atualizar}>
      <CabecalhoSimulados abaAtiva="simulados" titulo="Simulados" descricao="ENEM e vestibulares" />

      <View style={estilos.conteudo}>
        <EstadoConsulta consultas={[resumo] as const} compacto tituloErro="Não foi possível carregar seu resumo">
          {([dados]) => (
            <View style={estilos.estatisticas}>
              <StatCard rotulo="FEITOS" valor={String(dados.simuladosFeitos)} />
              <StatCard rotulo="QUESTÕES" valor={String(dados.questoesRespondidas)} />
              <StatCard
                rotulo="MÉDIA"
                valor={dados.aproveitamentoMedio === null ? '—' : formatarPorcentagem(dados.aproveitamentoMedio)}
                destaque
              />
              <View style={estilos.melhor}>
                <Texto variante="rotulo" cor="secundario">
                  MELHOR CATEGORIA
                </Texto>
                <Texto variante="corpoForte">
                  {dados.melhorArea === null
                    ? '—'
                    : `${NOME_AREA[dados.melhorArea.area]} · ${formatarPorcentagem(dados.melhorArea.porcentagem)}`}
                </Texto>
              </View>
            </View>
          )}
        </EstadoConsulta>

        <Secao titulo="Meus simulados" descricao="Revise as questões que você acertou e errou em cada tentativa">
          <View style={estilos.filtros}>
            {/* Só o ENEM tem questões por enquanto */}
            <Chip selecionado>ENEM</Chip>
            <Chip
              iconeDireita={<ChevronDown size={14} color={cores.texto} />}
              onPress={() =>
                escolherOpcao('Ordenar por', OPCOES_ORDEM, (nova) => {
                  setOrdem(nova)
                  setPagina(0)
                })
              }
            >
              {rotuloOrdem}
            </Chip>
          </View>

          <EstadoConsulta consultas={[simulados] as const} compacto tituloErro="Não foi possível carregar seus simulados">
            {([lista]) =>
              lista.content.length === 0 ? (
                <Card style={estilos.vazio}>
                  <View style={estilos.vazioIcone}>
                    <ClipboardList size={28} color={cores.verde} />
                  </View>
                  <Texto variante="subtitulo" centro>
                    Você ainda não fez nenhum simulado
                  </Texto>
                  <Texto variante="pequeno" cor="secundario" centro>
                    Monte o primeiro em menos de um minuto: escolha o tamanho, as áreas do ENEM e se quer cronômetro.
                    Depois é só acompanhar seu desempenho por aqui.
                  </Texto>
                  <Botao onPress={criarSimulado}>+ Criar meu primeiro simulado</Botao>
                </Card>
              ) : (
                <View style={estilos.lista}>
                  {lista.content.map((simulado, indice) => (
                    <SimuladoCard key={simulado.id} simulado={simulado} compacto={indice >= 2} />
                  ))}

                  {lista.totalPages > 1 ? (
                    <View style={estilos.paginacao}>
                      <Botao
                        variante="fantasma"
                        larguraTotal={false}
                        disabled={lista.page <= 0}
                        onPress={() => setPagina(lista.page - 1)}
                      >
                        Anterior
                      </Botao>
                      <Texto variante="pequeno" cor="secundario">
                        Página {lista.page + 1} de {lista.totalPages}
                      </Texto>
                      <Botao
                        variante="fantasma"
                        larguraTotal={false}
                        disabled={lista.page + 1 >= lista.totalPages}
                        onPress={() => setPagina(lista.page + 1)}
                      >
                        Próxima
                      </Botao>
                    </View>
                  ) : null}
                </View>
              )
            }
          </EstadoConsulta>
        </Secao>

        {!semSimulados ? (
          <Card fundo="creme" style={estilos.banner}>
            <Texto variante="subtitulo">Monte um simulado do jeito que você precisa</Texto>
            <Texto variante="pequeno" cor="secundario">
              Escolha o vestibular, as categorias, a quantidade de questões e o tipo de cronômetro.
            </Texto>
            <Botao onPress={criarSimulado}>+ Criar novo simulado</Botao>
          </Card>
        ) : null}
      </View>
    </Tela>
  )
}

const estilos = StyleSheet.create({
  conteudo: { padding: espacos.md, gap: espacos.lg },
  estatisticas: { flexDirection: 'row', flexWrap: 'wrap', gap: espacos.sm },
  melhor: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: espacos.md - 4,
    borderRadius: raios.lg,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  filtros: { flexDirection: 'row', gap: espacos.sm, marginBottom: espacos.sm },
  lista: { gap: espacos.md - 4 },
  vazio: { alignItems: 'center', gap: espacos.sm },
  vazioIcone: {
    width: 56,
    height: 56,
    borderRadius: raios.total,
    backgroundColor: cores.verdeSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paginacao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  banner: { gap: espacos.sm },
})
