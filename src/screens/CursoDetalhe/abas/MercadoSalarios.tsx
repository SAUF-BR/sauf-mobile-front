import { StyleSheet, View } from 'react-native'
import { BarChart } from 'react-native-gifted-charts'
import { BarraProgresso } from '@/components/ui/BarraProgresso/BarraProgresso'
import { Card } from '@/components/ui/Card/Card'
import { Secao } from '@/components/ui/Secao/Secao'
import { Texto } from '@/components/ui/Texto/Texto'
import type { Curso } from '@/features/cursos'
import { mercadoSalariosMock } from '@/features/cursos/mercadoSalariosMock'
import { formatarMoeda } from '@/lib/utils'
import { cores, escalaVerde, espacos, fontes } from '@/theme/tokens'

function Indicador({ rotulo, valor, destaque = false }: { rotulo: string; valor: string; destaque?: boolean }) {
  return (
    <Card style={estilos.indicador}>
      <Texto variante="rotulo" cor="secundario" style={estilos.rotuloIndicador}>
        {rotulo}
      </Texto>
      <Texto variante="numero" cor={destaque ? 'destaque' : 'padrao'}>
        {valor}
      </Texto>
    </Card>
  )
}

// Dados demonstrativos (mock), como no web, até a API ter mercado de trabalho
export function MercadoSalarios({ curso }: { curso: Curso }) {
  const dados = mercadoSalariosMock[curso.id]

  if (!dados) {
    return (
      <Card fundo="creme">
        <Texto variante="corpoForte">Mercado e salários</Texto>
        <Texto variante="pequeno" cor="secundario">
          Ainda não temos dados demonstrativos de mercado para este curso.
        </Texto>
      </Card>
    )
  }

  const maiorSalario = Math.max(...dados.areasAtuacao.map((area) => area.salarioMaximo))
  const meses = dados.demandaRegional.ultimosMeses
  const barras = meses.map((valor, indice) => ({
    value: valor,
    frontColor: escalaVerde[Math.min(escalaVerde.length - 1, Math.floor((indice / (meses.length - 1 || 1)) * (escalaVerde.length - 1)))],
  }))

  return (
    <View style={estilos.aba}>
      <View style={estilos.indicadores}>
        <Indicador rotulo="Salário inicial médio" valor={formatarMoeda(dados.salarioInicialMedio)} />
        <Indicador rotulo="Média com 5 anos" valor={formatarMoeda(dados.salarioMedioCincoAnos)} />
        <Indicador rotulo="Empregabilidade 12 meses" valor={`${dados.empregabilidade12Meses}%`} destaque />
      </View>

      <Secao titulo="Faixa salarial por área">
        <Card>
          {dados.areasAtuacao.map((area, indice) => (
            <View key={area.nome} style={estilos.area}>
              <Texto variante="corpoForte">{area.nome}</Texto>
              <Texto variante="pequeno" cor="secundario">
                {formatarMoeda(area.salarioMinimo)} – {formatarMoeda(area.salarioMaximo)}
              </Texto>
              <BarraProgresso
                progresso={area.salarioMaximo / maiorSalario}
                cor={indice % 2 === 0 ? cores.verde : cores.azulPrimario}
              />
            </View>
          ))}
        </Card>
      </Secao>

      <Card fundo="creme">
        <Texto variante="corpoForte">Demanda no {dados.demandaRegional.regiao}</Texto>
        <View style={estilos.demanda}>
          <Texto variante="tituloTela" cor="destaque">
            {dados.demandaRegional.variacaoPercentual > 0 ? '+' : ''}
            {dados.demandaRegional.variacaoPercentual}%
          </Texto>
          <Texto variante="pequeno" cor="secundario">
            vagas em 12 meses
          </Texto>
        </View>
        <BarChart
          data={barras}
          height={90}
          barWidth={28}
          spacing={12}
          initialSpacing={4}
          barBorderRadius={4}
          hideRules
          hideYAxisText
          yAxisThickness={0}
          xAxisThickness={0}
          disableScroll
          isAnimated
        />
      </Card>

      {dados.registroProfissional ? (
        <Card>
          <Texto variante="corpoForte">Registro profissional</Texto>
          <Texto variante="pequeno" cor="secundario">
            {dados.registroProfissional.descricao}
          </Texto>
          {dados.registroProfissional.sigla ? (
            <Texto variante="pequeno" cor="secundario">
              • {dados.registroProfissional.sigla} · registro obrigatório
            </Texto>
          ) : null}
          {dados.registroProfissional.habilitacoes !== undefined ? (
            <Texto variante="pequeno" cor="secundario">
              • {dados.registroProfissional.habilitacoes} habilitações possíveis
            </Texto>
          ) : null}
        </Card>
      ) : null}

      <Secao titulo="Onde estão as vagas">
        {dados.distribuicaoVagas.map((item) => (
          <Card key={item.setor} style={estilos.vaga}>
            <Texto variante="corpoForte" cor="destaque" style={estilos.percentual}>
              {item.percentual}%
            </Texto>
            <Texto variante="pequeno">{item.setor}</Texto>
          </Card>
        ))}
      </Secao>
    </View>
  )
}

const estilos = StyleSheet.create({
  aba: { gap: espacos.lg },
  indicadores: { gap: espacos.sm },
  indicador: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rotuloIndicador: { flex: 1 },
  area: { gap: espacos.xs, paddingVertical: espacos.xs },
  demanda: { flexDirection: 'row', alignItems: 'baseline', gap: espacos.sm },
  vaga: { flexDirection: 'row', alignItems: 'center', gap: espacos.md },
  percentual: { width: 48, fontFamily: fontes.sansNegrito },
})
