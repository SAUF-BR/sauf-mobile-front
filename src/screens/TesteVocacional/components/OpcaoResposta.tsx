import { memo } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Texto } from '@/components/ui/Texto/Texto'
import type { Alternativa } from '@/features/testeVocacional'
import { cores, espacos, raios } from '@/theme/tokens'

type OpcaoRespostaProps = {
  alternativa: Alternativa
  selecionada: boolean
  onSelecionar: (alternativaId: string) => void
}

export const OpcaoResposta = memo(function OpcaoResposta({ alternativa, selecionada, onSelecionar }: OpcaoRespostaProps) {
  return (
    <Pressable
      onPress={() => onSelecionar(alternativa.id)}
      accessibilityRole="radio"
      accessibilityState={{ selected: selecionada }}
      style={({ pressed }) => [estilos.opcao, selecionada && estilos.selecionada, pressed && !selecionada && estilos.pressionada]}
    >
      <View style={[estilos.letra, selecionada && estilos.letraSelecionada]}>
        <Texto variante="pequenoForte" cor={selecionada ? 'claro' : 'secundario'}>
          {alternativa.letra}
        </Texto>
      </View>
      <View style={estilos.textos}>
        <Texto variante={selecionada ? 'corpoForte' : 'corpo'}>{alternativa.texto}</Texto>
        {selecionada ? (
          <Texto variante="pequeno" cor="destaque">
            Selecionado
          </Texto>
        ) : null}
      </View>
    </Pressable>
  )
})

const estilos = StyleSheet.create({
  opcao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    padding: espacos.md,
    borderRadius: raios.lg,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  selecionada: { borderColor: cores.verde, backgroundColor: cores.verdeSuave },
  pressionada: { backgroundColor: cores.fundo },
  letra: {
    width: 32,
    height: 32,
    borderRadius: raios.total,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letraSelecionada: { backgroundColor: cores.verde, borderColor: cores.verde },
  textos: { flex: 1, gap: 2 },
})
