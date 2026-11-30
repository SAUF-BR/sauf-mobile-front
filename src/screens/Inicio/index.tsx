import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { EstadoConsulta } from '@/components/ui/EstadoConsulta/EstadoConsulta'
import { Secao } from '@/components/ui/Secao/Secao'
import { Tela } from '@/components/ui/Tela/Tela'
import { useUsuarioAtual } from '@/features/auth'
import { CursoCard, useCursosRecomendados } from '@/features/cursos'
import { FavoritarCurso } from '@/features/favoritos'
import { UniversidadeCard, useUniversidadesEmDestaque } from '@/features/universidades'
import { obterPrimeiroNome } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { espacos } from '@/theme/tokens'
import { AtalhosRapidos } from './components/AtalhosRapidos'
import { HeroBusca } from './components/HeroBusca'
import { PainelPrazos } from './components/PainelPrazos'

export function Inicio() {
  const queryClient = useQueryClient()
  const [atualizando, setAtualizando] = useState(false)
  const { data: usuario } = useUsuarioAtual()
  const consultaCursos = useCursosRecomendados()
  const consultaUniversidades = useUniversidadesEmDestaque()
  const totalUniversidades = consultaUniversidades.data?.totalElements

  async function atualizar() {
    setAtualizando(true)
    await queryClient.refetchQueries({ type: 'active' })
    setAtualizando(false)
  }

  return (
    <Tela semPadding atualizando={atualizando} onAtualizar={atualizar}>
      <HeroBusca primeiroNome={usuario ? obterPrimeiroNome(usuario.nome) : undefined} />

      <View style={estilos.conteudo}>
        <PainelPrazos />
        <AtalhosRapidos />

        {/* Igual para todos até a conta ter preferências de curso (mesmo critério do web) */}
        <Secao titulo="Cursos em destaque" acao={{ rotulo: 'Ver todos', href: ROTAS.cursos }}>
          <EstadoConsulta
            consultas={[consultaCursos]}
            mensagemCarregando="Carregando cursos…"
            tituloErro="Não foi possível carregar os cursos"
            compacto
          >
            {([cursos]) => (
              <View style={estilos.lista}>
                {cursos.map((curso) => (
                  <CursoCard key={curso.id} curso={curso} acao={<FavoritarCurso curso={curso} />} />
                ))}
              </View>
            )}
          </EstadoConsulta>
        </Secao>

        <Secao
          titulo="Instituições em destaque"
          acao={
            totalUniversidades !== undefined
              ? { rotulo: `Ver as ${totalUniversidades}`, href: ROTAS.universidades }
              : undefined
          }
        >
          <EstadoConsulta
            consultas={[consultaUniversidades]}
            mensagemCarregando="Carregando instituições…"
            tituloErro="Não foi possível carregar as instituições"
            compacto
          >
            {([destaques]) => (
              <View style={estilos.listaCompacta}>
                {destaques.content.map((universidade) => (
                  <UniversidadeCard key={universidade.id} universidade={universidade} />
                ))}
              </View>
            )}
          </EstadoConsulta>
        </Secao>
      </View>
    </Tela>
  )
}

const estilos = StyleSheet.create({
  conteudo: { padding: espacos.md, gap: espacos.xl - 8, paddingBottom: espacos.xl },
  lista: { gap: espacos.md },
  listaCompacta: { gap: espacos.sm },
})
