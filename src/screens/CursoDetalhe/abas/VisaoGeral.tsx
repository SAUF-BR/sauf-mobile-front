import { Link } from 'expo-router'
import { Pressable, StyleSheet, View } from 'react-native'
import { AvisoErro } from '@/components/ui/AvisoErro/AvisoErro'
import { BarraProgresso } from '@/components/ui/BarraProgresso/BarraProgresso'
import { Card } from '@/components/ui/Card/Card'
import { Esqueleto } from '@/components/ui/Esqueleto/Esqueleto'
import { EstadoConsulta } from '@/components/ui/EstadoConsulta/EstadoConsulta'
import { FonteOficial } from '@/components/ui/FonteOficial/FonteOficial'
import { Secao } from '@/components/ui/Secao/Secao'
import { Texto } from '@/components/ui/Texto/Texto'
import { useUsuarioAtual } from '@/features/auth'
import {
  calcularChance,
  escolherOfertaVisaoGeral,
  somarVagas,
  useOfertasCurso,
  type CorChance,
  type Curso,
  type OfertaCurso,
} from '@/features/cursos'
import { useFavoritarOferta } from '@/features/favoritos'
import { formatarInteiro, formatarNumero } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos } from '@/theme/tokens'
import { CardOferta } from '../components/CardOferta'
import { TextoDoSite } from '../components/TextoDoSite'

const ROTULO_CHANCE: Record<CorChance, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
  indisponivel: 'Sem referência',
}

const COR_CHANCE: Record<CorChance, string> = {
  baixa: cores.erro,
  media: cores.amarelo,
  alta: cores.verde,
  indisponivel: cores.cinza,
}

function descreverDiferenca(diferenca: number | null) {
  if (diferenca === null) return 'Não há nota de corte disponível para comparação.'
  if (diferenca > 0) return `Faltam ~${diferenca} pontos para a nota de corte de referência.`
  if (diferenca < 0) return `Sua nota está ${Math.abs(diferenca)} pontos acima da nota de corte de referência.`
  return 'Sua nota é igual à nota de corte de referência.'
}

// Chance pela nota do ENEM cadastrada no perfil; sem nota, convida a cadastrar
function CartaoChance({ notaCorte }: { notaCorte: number | null }) {
  const { data: usuario } = useUsuarioAtual()
  const notaAluno = usuario?.notaEnem ?? null

  if (notaAluno === null) {
    return (
      <Card fundo="creme">
        <Texto variante="corpoForte">Sua chance estimada</Texto>
        <Texto variante="pequeno" cor="secundario">
          {usuario
            ? 'Cadastre sua nota do ENEM em Minha conta para comparar com a nota de corte.'
            : 'Entre na sua conta e cadastre sua nota do ENEM para comparar com a nota de corte.'}
        </Texto>
        <Link href={usuario ? ROTAS.minhaConta : ROTAS.login} asChild>
          <Pressable accessibilityRole="link">
            <Texto variante="pequenoForte" cor="destaque">
              {usuario ? 'Cadastrar minha nota' : 'Entrar'}
            </Texto>
          </Pressable>
        </Link>
      </Card>
    )
  }

  const { diferencaNota, percentualNota, corChance } = calcularChance(notaCorte, notaAluno)

  return (
    <Card fundo="creme">
      <Texto variante="corpoForte">Sua chance estimada</Texto>
      <View style={estilos.chance}>
        <Texto variante="tituloTela">{ROTULO_CHANCE[corChance]}</Texto>
        <Texto variante="pequeno" cor="secundario">
          com nota {formatarNumero(notaAluno)}
        </Texto>
      </View>
      <BarraProgresso progresso={(percentualNota ?? 0) / 100} cor={COR_CHANCE[corChance]} />
      <Texto variante="pequeno" cor="secundario">
        {descreverDiferenca(diferencaNota)}
      </Texto>
    </Card>
  )
}

function Indicador({ rotulo, valor, carregando = false }: { rotulo: string; valor: string; carregando?: boolean }) {
  return (
    <Card style={estilos.indicador}>
      <Texto variante="rotulo" cor="secundario" numberOfLines={1}>
        {rotulo}
      </Texto>
      {carregando ? <Esqueleto largura={48} altura={20} /> : <Texto variante="numero">{valor}</Texto>}
    </Card>
  )
}

// Uma universidade pode ter várias ofertas (uma por campus ou página do curso no site)
function descreverContagem(lista: OfertaCurso[]) {
  const universidades = new Set(lista.map((oferta) => oferta.universidade.id)).size
  const texto = universidades === 1 ? '1 universidade' : `${universidades} universidades`
  if (lista.length === universidades) return `Ofertado em ${texto}.`
  return `Ofertado em ${texto}, em ${lista.length} ofertas (uma por campus).`
}

export function VisaoGeral({ curso }: { curso: Curso }) {
  const consultaOfertas = useOfertasCurso(curso.id)
  const favoritos = useFavoritarOferta()
  const ofertas = consultaOfertas.data
  const ofertaBase = ofertas ? escolherOfertaVisaoGeral(ofertas) : null
  const vagas = ofertas ? somarVagas(ofertas) : null
  const duracao = curso.duracaoSemestresMax ?? curso.duracaoSemestresMin

  return (
    <View style={estilos.aba}>
      <View style={estilos.indicadores}>
        <Indicador rotulo="Duração" valor={duracao ? `${duracao} sem.` : '—'} />
        <Indicador rotulo="Corte Sisu" valor={curso.notaCorteSisu !== null ? formatarNumero(curso.notaCorteSisu) : '—'} />
        <Indicador
          rotulo="Vagas/ano"
          valor={vagas !== null ? formatarInteiro(vagas) : '—'}
          carregando={consultaOfertas.isPending}
        />
      </View>

      <CartaoChance notaCorte={curso.notaCorteSisu} />

      <Secao titulo="O que você vai estudar">
        {consultaOfertas.isPending ? (
          <View style={estilos.esqueleto}>
            <Esqueleto />
            <Esqueleto />
            <Esqueleto largura="70%" />
          </View>
        ) : ofertaBase?.sobre ? (
          <>
            <TextoDoSite texto={ofertaBase.sobre} />
            <Texto variante="pequeno" cor="secundario">
              Visão geral baseada na {ofertaBase.universidade.sigla ?? ofertaBase.universidade.nome}.
            </Texto>
            {ofertaBase.urlOrigem ? <FonteOficial url={ofertaBase.urlOrigem} /> : null}
          </>
        ) : (
          <Texto cor="secundario">Ainda não temos uma descrição deste curso.</Texto>
        )}
      </Secao>

      {ofertaBase?.mercadoTrabalho?.trim() ? (
        <Card fundo="creme">
          <Texto variante="corpoForte">Onde você pode trabalhar</Texto>
          <TextoDoSite texto={ofertaBase.mercadoTrabalho} limite={300} />
        </Card>
      ) : null}

      <Secao titulo="Universidades">
        <EstadoConsulta
          consultas={[consultaOfertas]}
          mensagemCarregando="Carregando as universidades…"
          tituloErro="Não foi possível carregar as universidades"
          compacto
        >
          {([lista]) =>
            lista.length === 0 ? (
              <Texto cor="secundario">Ainda não encontramos universidades com este curso nas fontes oficiais.</Texto>
            ) : (
              <View style={estilos.ofertas}>
                <Texto variante="pequeno" cor="secundario">
                  {descreverContagem(lista)} Salve no coração a que você quer acompanhar.
                </Texto>
                {favoritos.erro ? <AvisoErro mensagem={`Não foi possível atualizar seus favoritos. ${favoritos.erro}`} /> : null}
                {lista.map((oferta) => (
                  <CardOferta
                    key={oferta.id}
                    oferta={oferta}
                    favorita={favoritos.ehFavorita(oferta.id)}
                    alternandoFavorita={favoritos.alternando(oferta.id)}
                    onAlternarFavorita={() => favoritos.alternarFavorita(oferta.id)}
                  />
                ))}
              </View>
            )
          }
        </EstadoConsulta>
      </Secao>
    </View>
  )
}

const estilos = StyleSheet.create({
  aba: { gap: espacos.lg },
  indicadores: { flexDirection: 'row', gap: espacos.sm },
  indicador: { flex: 1, gap: espacos.xs, padding: espacos.md - 4 },
  chance: { flexDirection: 'row', alignItems: 'baseline', gap: espacos.sm },
  esqueleto: { gap: espacos.sm },
  ofertas: { gap: espacos.md - 4 },
})
