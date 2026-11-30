import { router } from 'expo-router'
import { ChevronDown } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Abas } from '@/components/ui/Abas/Abas'
import { AvisoErro } from '@/components/ui/AvisoErro/AvisoErro'
import { Botao } from '@/components/ui/Botao/Botao'
import { CabecalhoTela } from '@/components/ui/CabecalhoTela/CabecalhoTela'
import { Carregando } from '@/components/ui/Carregando/Carregando'
import { Chip } from '@/components/ui/Chip/Chip'
import { EstadoErro } from '@/components/ui/EstadoErro/EstadoErro'
import { PedirLogin } from '@/components/ui/PedirLogin/PedirLogin'
import { Tag } from '@/components/ui/Tag/Tag'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import { type UsuarioAtual, useUsuarioAtual } from '@/features/auth'
import { ROTULO_MODALIDADE } from '@/features/cursos'
import {
  type UniversidadeFavoritaApi,
  useAlternarCursoFavorito,
  useAlternarUniversidadeFavorita,
  useCursosFavoritos,
  useUniversidadesFavoritas,
} from '@/features/favoritos'
import { obterNomeCurto, ROTULO_TIPO_UNIVERSIDADE } from '@/features/universidades'
import { escolherOpcao, formatarInteiro, formatarNumero } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { espacos } from '@/theme/tokens'
import { AvisoRemocao } from './components/AvisoRemocao'
import { CardFavorito } from './components/CardFavorito'
import { ComparacaoRapida } from './components/ComparacaoRapida'
import { PainelAlerta } from './components/PainelAlerta'
import {
  type AbaFavoritos,
  Comparadores_cursos,
  Comparadores_universidades,
  type CursoFavorito,
  formatarCampi,
  formatarDuracao,
  formatarMensalidade,
  formatarModalidades,
  grausDaOferta,
  Opcoes_ordenacao_cursos,
  Opcoes_ordenacao_universidades,
  Ordenacao_padrao_cursos,
  Ordenacao_padrao_universidades,
  paraCursoFavorito,
  Rotulo_grau,
} from './conteudo'
import { useFavoritos } from './useFavoritos'

const Sem_universidades: UniversidadeFavoritaApi[] = []
const Sem_cursos: CursoFavorito[] = []

// O mesmo curso pode estar em várias universidades
function nomeComUniversidade(curso: CursoFavorito) {
  return `${curso.nome} · ${obterNomeCurto(curso.universidade)}`
}

export function Favoritos() {
  const { data: usuario, isPending, isError, error, isFetching, refetch } = useUsuarioAtual()

  if (isPending) return <Carregando mensagem="Carregando seus favoritos…" atraso />

  if (isError && usuario === undefined) {
    return (
      <EstadoErro
        titulo="Não foi possível carregar sua conta"
        descricao={error?.message}
        onTentarDeNovo={() => void refetch()}
        tentando={isFetching}
      />
    )
  }

  if (!usuario) {
    return (
      <Tela>
        <PedirLogin
          titulo="Guarde suas opções favoritas"
          descricao="Entre para salvar cursos e universidades, comparar notas de corte e receber aviso dos prazos."
        />
      </Tela>
    )
  }

  return <FavoritosLogado usuario={usuario} />
}

function FavoritosLogado({ usuario }: { usuario: UsuarioAtual }) {
  const [aba, setAba] = useState<AbaFavoritos>('cursos')
  // Os alertas ainda não existem na API: o interruptor só guarda a escolha na tela (igual ao web)
  const [alertaCursosAtivo, setAlertaCursosAtivo] = useState(true)
  const [alertaUniversidadesAtivo, setAlertaUniversidadesAtivo] = useState(true)

  const cursosApi = useCursosFavoritos()
  const alternarCurso = useAlternarCursoFavorito()
  const cursosFavoritos = useMemo(() => cursosApi.data?.map(paraCursoFavorito) ?? Sem_cursos, [cursosApi.data])

  const cursos = useFavoritos({
    iniciais: cursosFavoritos,
    comparadores: Comparadores_cursos,
    ordenacaoPadrao: Ordenacao_padrao_cursos,
    aoRemover: (item) => alternarCurso.mutate({ cursoId: item.id, favoritar: false }),
    aoDesfazerRemocao: (item) => alternarCurso.mutate({ cursoId: item.id, favoritar: true, curso: item }),
  })

  const universidadesApi = useUniversidadesFavoritas()
  const alternarUniversidade = useAlternarUniversidadeFavorita()

  const universidades = useFavoritos({
    iniciais: universidadesApi.data ?? Sem_universidades,
    comparadores: Comparadores_universidades,
    ordenacaoPadrao: Ordenacao_padrao_universidades,
    aoRemover: (item) => alternarUniversidade.mutate({ universidadeId: item.id, favoritar: false }),
    aoDesfazerRemocao: (item) =>
      alternarUniversidade.mutate({ universidadeId: item.id, favoritar: true, universidade: item }),
  })

  const abas = [
    { valor: 'cursos' as const, rotulo: `Cursos ${cursos.total}` },
    { valor: 'universidades' as const, rotulo: `Universidades ${universidades.total}` },
  ]

  const ordenacaoCursos = Opcoes_ordenacao_cursos.find((opcao) => opcao.valor === cursos.ordenacao)
  const ordenacaoUniversidades = Opcoes_ordenacao_universidades.find((opcao) => opcao.valor === universidades.ordenacao)

  const consultaAtiva = aba === 'cursos' ? cursosApi : universidadesApi
  const totalAtivo = aba === 'cursos' ? cursos.total : universidades.total
  const alteracao = aba === 'cursos' ? alternarCurso : alternarUniversidade

  function renderizarLista() {
    if (consultaAtiva.isPending) return <Carregando mensagem="Carregando favoritos…" compacto />

    if (consultaAtiva.isError && !consultaAtiva.data) {
      return (
        <EstadoErro
          titulo={aba === 'cursos' ? 'Não foi possível carregar seus cursos favoritos' : 'Não foi possível carregar suas universidades favoritas'}
          descricao={consultaAtiva.error.message}
          onTentarDeNovo={() => void consultaAtiva.refetch()}
          tentando={consultaAtiva.isFetching}
          compacto
        />
      )
    }

    if (totalAtivo === 0) {
      return (
        <View style={estilos.vazio}>
          <Texto cor="secundario" centro>
            {aba === 'cursos' ? 'Você ainda não tem cursos favoritos.' : 'Você ainda não tem universidades favoritas.'}
          </Texto>
          <Botao
            variante="contorno"
            larguraTotal={false}
            onPress={() => router.push(aba === 'cursos' ? ROTAS.cursos : ROTAS.universidades)}
          >
            {aba === 'cursos' ? 'Explorar cursos' : 'Explorar universidades'}
          </Botao>
        </View>
      )
    }

    if (aba === 'cursos') {
      return cursos.resultados.map((curso) => (
        <CardFavorito
          key={curso.id}
          id={curso.id}
          nome={curso.nome}
          nomeAcessivel={nomeComUniversidade(curso)}
          imagem={{ src: null, descricao: `Foto do curso de ${curso.nome}`, placeholder: 'foto' }}
          tags={
            <>
              {grausDaOferta(curso).map((grau) => (
                <Tag key={grau} variante="destaque">
                  {Rotulo_grau[grau]}
                </Tag>
              ))}
              <Tag>{ROTULO_MODALIDADE[curso.modalidade]}</Tag>
            </>
          }
          detalhes={[obterNomeCurto(curso.universidade), `${curso.cidade}, ${curso.uf}`, formatarDuracao(curso)]
            .filter(Boolean)
            .join(' · ')}
          metricas={[
            { rotulo: 'Corte SISU', valor: curso.notaCorteSisu !== null ? formatarNumero(curso.notaCorteSisu) : '—' },
            { rotulo: 'Vagas', valor: curso.vagas !== null ? formatarInteiro(curso.vagas) : '—' },
            { rotulo: 'Mensalidade', valor: formatarMensalidade(curso) },
          ]}
          link={{ para: ROTAS.cursoDetalhe(curso.cursoId), rotulo: 'Ver curso' }}
          selecionado={cursos.selecionados.has(curso.id)}
          onAlternarSelecao={cursos.alternarSelecao}
          onRemover={cursos.remover}
        />
      ))
    }

    return universidades.resultados.map((universidade) => {
      const nomeCurto = obterNomeCurto(universidade)

      return (
        <CardFavorito
          key={universidade.id}
          id={universidade.id}
          nome={universidade.nome}
          nomeAcessivel={nomeCurto}
          imagem={{ src: universidade.logoUrl, descricao: `Logo ${nomeCurto}`, placeholder: 'logo' }}
          tags={
            <Tag variante={universidade.tipo === 'publica' ? 'destaque' : 'neutro'}>
              {ROTULO_TIPO_UNIVERSIDADE[universidade.tipo]}
            </Tag>
          }
          detalhes={[
            `${universidade.cidade}, ${universidade.uf}`,
            universidade.totalCampi > 0 && formatarCampi(universidade.totalCampi),
            formatarModalidades(universidade.modalidades),
          ]
            .filter(Boolean)
            .join(' · ')}
          metricas={[
            { rotulo: 'Nota MEC', valor: universidade.notaMec !== null ? String(universidade.notaMec) : '—' },
            { rotulo: 'Cursos', valor: formatarInteiro(universidade.totalCursos) },
          ]}
          link={{ para: ROTAS.universidadeDetalhe(universidade.id), rotulo: 'Ver universidade' }}
          selecionado={universidades.selecionados.has(universidade.id)}
          onAlternarSelecao={universidades.alternarSelecao}
          onRemover={universidades.remover}
        />
      )
    })
  }

  return (
    <Tela
      semPadding
      atualizando={consultaAtiva.isRefetching}
      onAtualizar={() => void consultaAtiva.refetch()}
    >
      <CabecalhoTela titulo="Meus favoritos" descricao="Salve, compare e acompanhe os prazos das suas opções">
        <Abas abas={abas} ativa={aba} onTrocar={setAba} />
      </CabecalhoTela>

      <View style={estilos.conteudo}>
        {totalAtivo > 0 ? (
          <View style={estilos.ordenar}>
            <Chip
              iconeDireita={<ChevronDown size={14} />}
              onPress={() =>
                aba === 'cursos'
                  ? escolherOpcao('Ordenar por', Opcoes_ordenacao_cursos, cursos.ordenar)
                  : escolherOpcao('Ordenar por', Opcoes_ordenacao_universidades, universidades.ordenar)
              }
            >
              {`Ordenar: ${(aba === 'cursos' ? ordenacaoCursos : ordenacaoUniversidades)?.rotulo ?? ''}`}
            </Chip>
          </View>
        ) : null}

        {aba === 'cursos' && cursos.total > 0 ? (
          <ComparacaoRapida
            coresAlternadas
            mensagemVazia="Marque os cursos que você quer comparar."
            itens={cursos.comparados.map((curso) => ({
              id: curso.id,
              rotulo: nomeComUniversidade(curso),
              valor: curso.notaCorteSisu,
              valorTexto: curso.notaCorteSisu !== null ? formatarNumero(curso.notaCorteSisu) : 'sem corte SISU',
            }))}
            rodape={usuario.notaEnem !== null ? `Sua média no ENEM: ${formatarNumero(usuario.notaEnem, 0)}` : undefined}
          />
        ) : null}

        {aba === 'universidades' && universidades.total > 0 ? (
          <ComparacaoRapida
            mensagemVazia="Marque as universidades que você quer comparar."
            itens={universidades.comparados.map((universidade) => ({
              id: universidade.id,
              rotulo: `${obterNomeCurto(universidade)} · cursos`,
              valor: universidade.totalCursos,
              valorTexto: formatarInteiro(universidade.totalCursos),
            }))}
          />
        ) : null}

        {alteracao.isError ? (
          <AvisoErro mensagem={`Não foi possível atualizar seus favoritos. ${alteracao.error.message}`} />
        ) : null}

        {renderizarLista()}

        {aba === 'cursos' ? (
          <AvisoRemocao
            nomeItem={cursos.ultimaRemocao ? nomeComUniversidade(cursos.ultimaRemocao) : null}
            onDesfazer={cursos.desfazerRemocao}
          />
        ) : (
          <AvisoRemocao
            nomeItem={universidades.ultimaRemocao ? obterNomeCurto(universidades.ultimaRemocao) : null}
            onDesfazer={universidades.desfazerRemocao}
          />
        )}

        {aba === 'cursos' ? (
          <PainelAlerta
            titulo="Alerta de prazos"
            descricao="Avisamos por e-mail 5 dias antes de cada inscrição dos seus favoritos."
            ativo={alertaCursosAtivo}
            onAlternar={() => setAlertaCursosAtivo((atual) => !atual)}
          />
        ) : (
          <PainelAlerta
            titulo="Alerta de processos seletivos"
            descricao="Avisamos quando uma universidade favorita abrir inscrição ou publicar edital."
            ativo={alertaUniversidadesAtivo}
            onAlternar={() => setAlertaUniversidadesAtivo((atual) => !atual)}
          />
        )}
      </View>
    </Tela>
  )
}

const estilos = StyleSheet.create({
  conteudo: { padding: espacos.md, gap: espacos.md },
  ordenar: { flexDirection: 'row' },
  vazio: { alignItems: 'center', gap: espacos.md, paddingVertical: espacos.lg },
})
