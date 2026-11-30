import { Link } from 'expo-router'
import { Equal, Triangle } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'
import { BarraProgresso } from '@/components/ui/BarraProgresso/BarraProgresso'
import { Texto } from '@/components/ui/Texto/Texto'
import { NOME_AREA, type AproveitamentoArea } from '@/features/simulados'
import { ROTAS } from '@/routes/paths'
import { cores, espacos } from '@/theme/tokens'
import { Painel } from '../../compartilhados/Painel'
import { calcularVariacao, formatarPontos, formatarPorcentagem, type Variacao } from '../../compartilhados/conteudo'

// Abaixo disso a barra fica amarela
const LIMITE_ALERTA = 50

const LEITURA_TENDENCIA = {
  alta: 'subiu',
  baixa: 'caiu',
  estavel: 'sem variação',
} as const

const COR_SENTIDO: Record<Variacao['sentido'], string> = {
  positivo: cores.verde,
  negativo: cores.erro,
  neutro: cores.textoSecundario,
}

function IndicadorVariacao({ variacao }: { variacao: Variacao }) {
  const cor = COR_SENTIDO[variacao.sentido]
  return (
    <View style={estilos.variacao}>
      {variacao.tendencia === 'estavel' ? (
        <Equal size={11} strokeWidth={3} color={cor} />
      ) : (
        <Triangle size={9} color={cor} fill={cor} style={variacao.tendencia === 'baixa' ? estilos.paraBaixo : undefined} />
      )}
      <Texto variante="pequenoForte" style={{ color: cor }}>
        {variacao.texto}
      </Texto>
    </View>
  )
}

export function AcertosCategoria({ areas }: { areas: AproveitamentoArea[] }) {
  return (
    <Painel titulo="Acertos por área" subtitulo="Aproveitamento no período e variação em relação ao período anterior">
      {areas.map(({ area, aproveitamento }) => {
        const atual = aproveitamento.atual
        const variacao = calcularVariacao(aproveitamento, formatarPontos)
        const leitura =
          atual === null
            ? `${NOME_AREA[area]}: sem questões no período`
            : `${NOME_AREA[area]}: ${formatarPorcentagem(Math.round(atual))}${variacao ? `, ${LEITURA_TENDENCIA[variacao.tendencia]} ${variacao.texto}` : ''}`

        return (
          <View key={area} style={estilos.linha} accessible accessibilityLabel={leitura}>
            <View style={estilos.topo}>
              <Texto variante="pequenoForte" style={estilos.nome}>
                {NOME_AREA[area]}
              </Texto>
              <Texto variante="pequenoForte">{atual === null ? '—' : formatarPorcentagem(Math.round(atual))}</Texto>
              {variacao ? <IndicadorVariacao variacao={variacao} /> : null}
            </View>
            <BarraProgresso
              progresso={(atual ?? 0) / 100}
              cor={atual !== null && atual < LIMITE_ALERTA ? cores.amarelo : cores.azulPrimario}
              corTrilho={cores.placeholder}
            />
          </View>
        )
      })}

      <Link href={ROTAS.simulados} style={estilos.link}>
        <Texto variante="pequenoForte" cor="destaque">
          Ver meus simulados →
        </Texto>
      </Link>
    </Painel>
  )
}

const estilos = StyleSheet.create({
  linha: { gap: espacos.xs + 2 },
  topo: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  nome: { flex: 1 },
  variacao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    minWidth: 52,
    justifyContent: 'flex-end',
  },
  paraBaixo: { transform: [{ rotate: '180deg' }] },
  link: { alignSelf: 'flex-end', paddingTop: espacos.xs },
})
