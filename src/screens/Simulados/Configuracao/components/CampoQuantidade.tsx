import { Minus, Plus } from 'lucide-react-native'
import { useState } from 'react'
import { Pressable, StyleSheet, TextInput, View } from 'react-native'
import { Texto } from '@/components/ui/Texto/Texto'
import { cores, espacos, fontes, raios, tamanhos } from '@/theme/tokens'

type CampoQuantidadeProps = {
  rotulo: string
  valor: number
  minimo: number
  maximo: number
  // Ex.: "135 disponíveis"
  detalhe?: string
  onMudar: (valor: number) => void
}

const limitar = (valor: number, minimo: number, maximo: number) => Math.min(Math.max(valor, minimo), maximo)

// Número com − e +; o valor digitado fica sempre entre o mínimo e o máximo (igual ao NumberField do web)
export function CampoQuantidade({ rotulo, valor, minimo, maximo, detalhe, onMudar }: CampoQuantidadeProps) {
  // Texto enquanto a pessoa digita; o número só é corrigido ao sair do campo
  const [rascunho, setRascunho] = useState<string | null>(null)

  function confirmar() {
    if (rascunho === null) return
    const numero = Number.parseInt(rascunho, 10)
    onMudar(limitar(Number.isNaN(numero) ? minimo : numero, minimo, maximo))
    setRascunho(null)
  }

  return (
    <View style={estilos.campo}>
      <Texto variante="pequenoForte">{rotulo}</Texto>
      <View style={estilos.grupo}>
        <Pressable
          style={estilos.passo}
          onPress={() => onMudar(limitar(valor - 1, minimo, maximo))}
          disabled={valor <= minimo}
          accessibilityRole="button"
          accessibilityLabel={`Diminuir ${rotulo}`}
          hitSlop={espacos.xs}
        >
          <Minus size={16} color={valor <= minimo ? cores.cinza : cores.verde} />
        </Pressable>
        <TextInput
          style={estilos.entrada}
          value={rascunho ?? String(valor)}
          onChangeText={setRascunho}
          onBlur={confirmar}
          onSubmitEditing={confirmar}
          keyboardType="number-pad"
          selectTextOnFocus
          accessibilityLabel={rotulo}
        />
        <Pressable
          style={estilos.passo}
          onPress={() => onMudar(limitar(valor + 1, minimo, maximo))}
          disabled={valor >= maximo}
          accessibilityRole="button"
          accessibilityLabel={`Aumentar ${rotulo}`}
          hitSlop={espacos.xs}
        >
          <Plus size={16} color={valor >= maximo ? cores.cinza : cores.verde} />
        </Pressable>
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
  campo: { gap: espacos.xs },
  grupo: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raios.md,
    backgroundColor: cores.superficie,
  },
  passo: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  entrada: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fontes.sansSemi,
    fontSize: tamanhos.destaque,
    color: cores.texto,
    paddingVertical: espacos.sm,
  },
})
