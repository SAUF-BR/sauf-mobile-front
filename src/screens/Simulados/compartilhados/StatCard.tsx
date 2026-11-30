import { Equal, Triangle } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'
import { Texto } from '@/components/ui/Texto/Texto'
import { cores, espacos, raios } from '@/theme/tokens'
import type { Variacao } from './conteudo'

type StatCardProps = {
  rotulo: string
  valor: string
  complemento?: string
  variacao?: Variacao | null
  detalhe?: string
  destaque?: boolean
  // 2: dois por linha (grade 2x2); padrão: três por linha
  colunas?: 2 | 3
}

const Leitura_tendencia: Record<Variacao['tendencia'], string> = {
  alta: 'aumento de',
  baixa: 'queda de',
  estavel: 'sem variação,',
}

const Cor_sentido: Record<Variacao['sentido'], string> = {
  positivo: cores.verde,
  negativo: cores.erro,
  neutro: cores.textoSecundario,
}

// Número de destaque com rótulo e, quando há período anterior, a variação (▲ / ▼)
export function StatCard({ rotulo, valor, complemento, variacao, detalhe, destaque = false, colunas = 3 }: StatCardProps) {
  const cor = variacao ? Cor_sentido[variacao.sentido] : cores.textoSecundario

  return (
    <View style={[estilos.card, colunas === 2 && estilos.duasColunas, destaque && estilos.destaque]}>
      <Texto variante="rotulo" cor="secundario">
        {rotulo}
      </Texto>
      <View style={estilos.linha}>
        <Texto variante="numero" cor={destaque ? 'destaque' : 'padrao'}>
          {valor}
        </Texto>
        {complemento ? (
          <Texto variante="pequeno" cor="secundario">
            {complemento}
          </Texto>
        ) : null}
        {variacao ? (
          <View style={estilos.variacao} accessibilityLabel={`${Leitura_tendencia[variacao.tendencia]} ${variacao.texto}`}>
            {variacao.tendencia === 'estavel' ? (
              <Equal size={12} strokeWidth={3} color={cor} />
            ) : (
              <Triangle size={10} color={cor} fill={cor} style={variacao.tendencia === 'baixa' ? estilos.paraBaixo : undefined} />
            )}
            <Texto variante="pequenoForte" style={{ color: cor }}>
              {variacao.texto}
            </Texto>
          </View>
        ) : null}
      </View>
      {detalhe ? (
        <Texto variante="pequeno" cor="secundario">
          {detalhe}
        </Texto>
      ) : null}
    </View>
  )
}

const estilos = StyleSheet.create({
  card: {
    flexGrow: 1,
    flexBasis: '30%',
    gap: espacos.xs,
    padding: espacos.md - 4,
    borderRadius: raios.lg,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  duasColunas: { flexBasis: '45%' },
  destaque: {
    backgroundColor: cores.verdeSuave,
    borderColor: cores.verdeSuave,
  },
  linha: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: espacos.xs,
  },
  variacao: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  paraBaixo: { transform: [{ rotate: '180deg' }] },
})
