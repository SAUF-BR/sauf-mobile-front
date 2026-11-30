import { Redirect, router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { AvisoErro } from '@/components/ui/AvisoErro/AvisoErro'
import { Botao } from '@/components/ui/Botao/Botao'
import { CabecalhoTela } from '@/components/ui/CabecalhoTela/CabecalhoTela'
import { Carregando } from '@/components/ui/Carregando/Carregando'
import { EstadoErro } from '@/components/ui/EstadoErro/EstadoErro'
import { Secao } from '@/components/ui/Secao/Secao'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import { CursoCard, useCursosPorArea } from '@/features/cursos'
import { FavoritarCurso } from '@/features/favoritos'
import { ROTULO_AREA, useRefazerTeste, useResultadoTeste } from '@/features/testeVocacional'
import { ROTAS } from '@/routes/paths'
import { espacos } from '@/theme/tokens'
import { PainelAfinidades } from './components/PainelAfinidades'

export function ResultadoTeste() {
  const { data: resultado, isPending, isLoadingError, error, refetch, isFetching } = useResultadoTeste()
  const refazer = useRefazerTeste()

  if (isPending) return <Carregando mensagem="Carregando seu resultado…" atraso />

  if (isLoadingError) {
    return (
      <EstadoErro
        titulo="Não foi possível carregar o resultado"
        descricao={error.message}
        onTentarDeNovo={() => void refetch()}
        tentando={isFetching}
      />
    )
  }

  if (!resultado) return <Redirect href={ROTAS.testeVocacional} />

  const area = ROTULO_AREA[resultado.areaPrincipal]

  function refazerTeste() {
    refazer.mutate(undefined, { onSuccess: () => router.replace(ROTAS.testeVocacionalPerguntas) })
  }

  return (
    <Tela
      semPadding
      rodape={
        <>
          <Botao onPress={() => router.push(ROTAS.busca(area))}>Ver cursos de {area}</Botao>
          <Botao variante="contorno" carregando={refazer.isPending} onPress={refazerTeste}>
            Refazer o teste
          </Botao>
          {refazer.isError ? <AvisoErro mensagem={refazer.error.message} /> : null}
        </>
      }
    >
      <CabecalhoTela
        sobretitulo={`RESULTADO · ${resultado.totalRespostas} RESPOSTAS`}
        titulo={
          <Texto variante="tituloTela">
            Sua área de maior afinidade é{' '}
            <Texto variante="tituloTela" cor="destaque" italico>
              {area}
            </Texto>
          </Texto>
        }
        descricao={resultado.descricao}
      >
        <PainelAfinidades afinidades={resultado.afinidades} concluidoEm={resultado.concluidoEm} />
      </CabecalhoTela>

      <View style={estilos.conteudo}>
        <CursosRecomendados area={area} />
      </View>
    </Tela>
  )
}

function CursosRecomendados({ area }: { area: string }) {
  const { data } = useCursosPorArea(area)

  return (
    <Secao
      titulo="Cursos recomendados"
      descricao="Baseado no seu resultado e na sua região"
      acao={data && data.total > 0 ? { rotulo: `Ver todos os ${data.total}`, href: ROTAS.busca(area) } : undefined}
    >
      <View style={estilos.cursos}>
        {data?.cursos.map((curso) => (
          <CursoCard key={curso.id} curso={curso} acao={<FavoritarCurso curso={curso} />} />
        ))}
      </View>
    </Secao>
  )
}

const estilos = StyleSheet.create({
  conteudo: { padding: espacos.md },
  cursos: { gap: espacos.md },
})
