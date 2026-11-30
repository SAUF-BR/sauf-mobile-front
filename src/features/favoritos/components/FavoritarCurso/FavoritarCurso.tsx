import { router } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Botao } from '@/components/ui/Botao/Botao'
import { Janela } from '@/components/ui/Janela/Janela'
import { EstadoConsulta } from '@/components/ui/EstadoConsulta/EstadoConsulta'
import { Texto } from '@/components/ui/Texto/Texto'
import { ROTAS } from '@/routes/paths'
import { cores, espacos } from '@/theme/tokens'
import { useUsuarioAtual } from '../../../auth/hooks'
import { useOfertasCurso } from '../../../cursos/hooks'
import { formatarLocal, ROTULO_GRAU_OFERTA } from '../../../cursos/ofertas'
import type { OfertaCurso } from '../../../cursos/types'
import { ROTULO_MODALIDADE } from '../../../cursos/utils'
import { useCursosComOfertaFavorita, useFavoritarOferta } from '../../hooks'
import type { CursoFavoritoApi } from '../../types'
import { BotaoFavorito } from '../BotaoFavorito/BotaoFavorito'

type FavoritarCursoProps = {
  curso: { id: string; nome: string }
  comTexto?: boolean
}

// Só para a lista de favoritos já ter a oferta; ela é buscada de novo logo depois
function paraFavorito(oferta: OfertaCurso): CursoFavoritoApi {
  return {
    id: oferta.id,
    curso: oferta.curso,
    universidade: oferta.universidade as CursoFavoritoApi['universidade'],
    opcoes: oferta.opcoes,
    modalidade: oferta.modalidade ?? 'presencial',
    duracaoSemestres: oferta.duracaoSemestres,
    duracaoTexto: oferta.duracaoTexto,
    cidade: oferta.cidade ?? '',
    uf: (oferta.uf ?? '') as CursoFavoritoApi['uf'],
    vagas: oferta.vagas,
    gratuito: oferta.gratuito,
    notaCorteSisu: oferta.notaCorteSisu,
    mensalidade: null,
  }
}

function resumoOferta(oferta: OfertaCurso) {
  const graus = [...new Set(oferta.opcoes.map((opcao) => ROTULO_GRAU_OFERTA[opcao.grau]))]

  return [formatarLocal(oferta), oferta.modalidade && ROTULO_MODALIDADE[oferta.modalidade], graus.join(', ')]
    .filter(Boolean)
    .join(' · ')
}

// Favorito é por oferta (D-38): o coração do curso abre a lista das universidades num
// sheet nativo, e cada uma tem o seu coração. O do curso fica cheio se alguma estiver salva
export function FavoritarCurso({ curso, comTexto = false }: FavoritarCursoProps) {
  const { data: usuario } = useUsuarioAtual()
  const [aberto, setAberto] = useState(false)
  const comFavorito = useCursosComOfertaFavorita()
  const ativo = comFavorito.data?.has(curso.id) ?? false

  function abrir() {
    if (!usuario) {
      router.push(ROTAS.login)
      return
    }
    setAberto(true)
  }

  function irPara(destino: Parameters<typeof router.push>[0]) {
    setAberto(false)
    router.push(destino)
  }

  return (
    <>
      <BotaoFavorito
        ativo={ativo}
        nomeItem={curso.nome}
        onAlternar={abrir}
        abreJanela={Boolean(usuario)}
        comTexto={comTexto}
      />

      <Janela
        aberta={aberto}
        onFechar={() => setAberto(false)}
        titulo={`Favoritar ${curso.nome}`}
        descricao="Escolha as universidades. Cada uma fica salva separada nos seus favoritos."
        rodape={
          <>
            <Botao variante="contorno" onPress={() => irPara(ROTAS.cursoDetalhe(curso.id))}>
              Ver o curso
            </Botao>
            <Botao variante="fantasma" onPress={() => irPara(ROTAS.favoritos)}>
              Meus favoritos
            </Botao>
          </>
        }
      >
        {aberto ? <ListaOfertas cursoId={curso.id} /> : null}
      </Janela>
    </>
  )
}

// Só existe com a janela aberta: as ofertas são buscadas no primeiro toque
function ListaOfertas({ cursoId }: { cursoId: string }) {
  const consulta = useOfertasCurso(cursoId)
  const favoritar = useFavoritarOferta()

  return (
    <EstadoConsulta
      consultas={[consulta]}
      mensagemCarregando="Carregando as universidades…"
      tituloErro="Não foi possível carregar as universidades"
      compacto
    >
      {([ofertas]) =>
        ofertas.length === 0 ? (
          <Texto cor="secundario">Nenhuma universidade com este curso por enquanto.</Texto>
        ) : (
          <>
            {ofertas.map((oferta) => {
              const { universidade } = oferta
              const nome = universidade.sigla ? `${universidade.sigla} · ${universidade.nome}` : universidade.nome
              const nomeAcessivel = [`${oferta.curso.nome} · ${universidade.sigla ?? universidade.nome}`, oferta.cidade]
                .filter(Boolean)
                .join(', ')

              return (
                <View key={oferta.id} style={estilos.item}>
                  <View style={estilos.textos}>
                    <Texto variante="corpoForte">{nome}</Texto>
                    <Texto variante="pequeno" cor="secundario">
                      {resumoOferta(oferta)}
                    </Texto>
                  </View>
                  <BotaoFavorito
                    ativo={favoritar.ehFavorita(oferta.id)}
                    nomeItem={nomeAcessivel}
                    disabled={favoritar.alternando(oferta.id)}
                    onAlternar={() => favoritar.alternarFavorita(oferta.id, paraFavorito(oferta))}
                  />
                </View>
              )
            })}
            {favoritar.erro ? (
              <Texto variante="pequeno" cor="erro" accessibilityRole="alert">
                {favoritar.erro}
              </Texto>
            ) : null}
          </>
        )
      }
    </EstadoConsulta>
  )
}

const estilos = StyleSheet.create({
  textos: { flex: 1, gap: espacos.xs },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    padding: espacos.md,
    backgroundColor: cores.superficie,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: cores.borda,
  },
})
