import { StyleSheet, View } from 'react-native'
import { BarraProgresso } from '@/components/ui/BarraProgresso/BarraProgresso'
import { Card } from '@/components/ui/Card/Card'
import { Texto } from '@/components/ui/Texto/Texto'
import { type AfinidadeArea, type AreaVocacional, ROTULO_AREA } from '@/features/testeVocacional'
import { formatarDataPorExtenso } from '@/lib/utils'
import { cores, espacos } from '@/theme/tokens'

const COR_AREA: Record<AreaVocacional, string> = {
  tecnologia: cores.verde,
  saude: cores.azulPrimario,
  educacao: cores.verdeMedio,
}

type PainelAfinidadesProps = {
  afinidades: AfinidadeArea[]
  concluidoEm: string
}

export function PainelAfinidades({ afinidades, concluidoEm }: PainelAfinidadesProps) {
  return (
    <Card style={estilos.painel}>
      <Texto variante="subtitulo">Afinidade por área</Texto>
      {afinidades.map(({ area, percentual }, indice) => (
        <View key={area} style={estilos.item}>
          <View style={estilos.rotulo}>
            <Texto variante={indice === 0 ? 'corpoForte' : 'corpo'}>{ROTULO_AREA[area]}</Texto>
            <Texto variante="corpoForte">{percentual}%</Texto>
          </View>
          <BarraProgresso progresso={percentual / 100} cor={COR_AREA[area]} corTrilho={cores.placeholder} />
        </View>
      ))}
      <View style={estilos.conclusao}>
        <View style={estilos.ponto} />
        <Texto variante="pequeno" cor="secundario">
          Concluído em {formatarDataPorExtenso(concluidoEm)}
        </Texto>
      </View>
    </Card>
  )
}

const estilos = StyleSheet.create({
  painel: { gap: espacos.md - 4 },
  item: { gap: espacos.xs + 2 },
  rotulo: { flexDirection: 'row', justifyContent: 'space-between' },
  conclusao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.sm,
    paddingTop: espacos.md - 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: cores.borda,
  },
  ponto: { width: 6, height: 6, borderRadius: 3, backgroundColor: cores.amarelo },
})
