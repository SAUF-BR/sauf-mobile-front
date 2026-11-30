import { StyleSheet, View } from 'react-native'
import { Card } from '@/components/ui/Card/Card'
import { Interruptor } from '@/components/ui/Interruptor/Interruptor'
import { Texto } from '@/components/ui/Texto/Texto'
import { espacos } from '@/theme/tokens'

type PainelAlertaProps = {
  titulo: string
  descricao: string
  ativo: boolean
  onAlternar: () => void
}

export function PainelAlerta({ titulo, descricao, ativo, onAlternar }: PainelAlertaProps) {
  return (
    <Card style={estilos.painel}>
      <Texto variante="subtitulo">{titulo}</Texto>
      <Texto variante="pequeno" cor="secundario">
        {descricao}
      </Texto>
      <View style={estilos.linha}>
        <Interruptor value={ativo} onValueChange={onAlternar} accessibilityLabel={titulo} />
        <Texto variante="corpoForte">{ativo ? 'Ativado' : 'Desativado'}</Texto>
      </View>
    </Card>
  )
}

const estilos = StyleSheet.create({
  painel: { gap: espacos.sm },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espacos.md - 4, marginTop: espacos.xs },
})
