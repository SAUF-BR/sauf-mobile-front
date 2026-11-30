import { Pressable, StyleSheet, View } from 'react-native'
import { Tag } from '@/components/ui/Tag/Tag'
import { Texto } from '@/components/ui/Texto/Texto'
import type { Tamanho } from '@/features/simulados'
import { cores, espacos, raios } from '@/theme/tokens'

export type TamanhoOpcao = {
  id: Tamanho
  titulo: string
  questoes: number
  descricaoTempo: string
  subtexto: string
  sugerida?: boolean
}

type TamanhoCardProps = {
  opcao: TamanhoOpcao
  selecionado: boolean
  desabilitado?: boolean
  onSelecionar: () => void
}

export function TamanhoCard({ opcao, selecionado, desabilitado = false, onSelecionar }: TamanhoCardProps) {
  return (
    <Pressable
      onPress={onSelecionar}
      disabled={desabilitado}
      accessibilityRole="radio"
      accessibilityState={{ selected: selecionado, disabled: desabilitado }}
      style={[estilos.card, selecionado && estilos.selecionado, desabilitado && estilos.desabilitado]}
    >
      <View style={estilos.topo}>
        <Texto variante="corpoForte">{opcao.titulo}</Texto>
        {opcao.sugerida ? <Tag variante="destaque">SUGERIDA</Tag> : null}
        <View style={estilos.flex} />
        <View style={[estilos.radio, selecionado && estilos.radioMarcado]} />
      </View>
      <Texto variante="numero">
        {opcao.questoes}{' '}
        <Texto variante="pequeno" cor="secundario">
          questões
        </Texto>
      </Texto>
      <Texto variante="pequeno" cor="secundario">
        {opcao.descricaoTempo} {opcao.subtexto}
      </Texto>
    </Pressable>
  )
}

const estilos = StyleSheet.create({
  card: {
    gap: espacos.xs,
    padding: espacos.md,
    borderRadius: raios.lg,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  selecionado: { borderColor: cores.verde, backgroundColor: cores.verdeSuave },
  desabilitado: { opacity: 0.5 },
  topo: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  flex: { flex: 1 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: cores.borda },
  radioMarcado: { borderColor: cores.verde, borderWidth: 5 },
})
