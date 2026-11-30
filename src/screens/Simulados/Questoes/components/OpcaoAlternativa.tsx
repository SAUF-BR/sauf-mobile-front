import { memo } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Texto } from '@/components/ui/Texto/Texto'
import { ConteudoQuestao } from '@/features/simulados'
import { cores, espacos, raios } from '@/theme/tokens'

type OpcaoAlternativaProps = {
  letra: string
  texto: string
  selecionada: boolean
  desabilitada: boolean
  onSelecionar: (letra: string) => void
}

export const OpcaoAlternativa = memo(function OpcaoAlternativa({
  letra,
  texto,
  selecionada,
  desabilitada,
  onSelecionar,
}: OpcaoAlternativaProps) {
  return (
    <Pressable
      onPress={() => onSelecionar(letra)}
      disabled={desabilitada}
      accessibilityRole="radio"
      accessibilityState={{ selected: selecionada, disabled: desabilitada }}
      accessibilityLabel={`Alternativa ${letra}`}
      style={[estilos.opcao, selecionada && estilos.selecionada]}
    >
      <View style={[estilos.letra, selecionada && estilos.letraSelecionada]}>
        <Texto variante="pequenoForte" cor={selecionada ? 'claro' : 'secundario'}>
          {letra}
        </Texto>
      </View>
      <View style={estilos.texto}>
        <ConteudoQuestao texto={texto} />
        {selecionada ? (
          <Texto variante="pequeno" cor="destaque">
            Sua resposta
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
    gap: espacos.md - 4,
    paddingHorizontal: espacos.md - 2,
    paddingVertical: espacos.sm,
    borderRadius: raios.lg,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  selecionada: { borderColor: cores.verde, backgroundColor: cores.verdeSuave },
  letra: {
    width: 30,
    height: 30,
    borderRadius: raios.total,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letraSelecionada: { backgroundColor: cores.verde, borderColor: cores.verde },
  texto: { flex: 1 },
})
