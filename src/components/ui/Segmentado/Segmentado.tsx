import { Pressable, StyleSheet, Text, View } from 'react-native'
import { cores, espacos, fontes, raios } from '@/theme/tokens'

type Opcao<T extends string> = { valor: T; rotulo: string; detalhe?: string }

type SegmentadoProps<T extends string> = {
  opcoes: readonly Opcao<T>[]
  valor: T
  onTrocar: (valor: T) => void
}

// Controle segmentado de largura total (7 dias · Último mês · Último ano, Mensal · Anual)
export function Segmentado<T extends string>({ opcoes, valor, onTrocar }: SegmentadoProps<T>) {
  return (
    <View style={estilos.trilho} accessibilityRole="tablist">
      {opcoes.map((opcao) => {
        const ativo = opcao.valor === valor
        return (
          <Pressable
            key={opcao.valor}
            onPress={() => onTrocar(opcao.valor)}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativo }}
            style={[estilos.opcao, ativo && estilos.ativo]}
          >
            <Text style={[estilos.texto, ativo && estilos.textoAtivo]}>{opcao.rotulo}</Text>
            {opcao.detalhe ? (
              <Text style={[estilos.detalhe, ativo && estilos.textoAtivo]}>{opcao.detalhe}</Text>
            ) : null}
          </Pressable>
        )
      })}
    </View>
  )
}

const estilos = StyleSheet.create({
  trilho: {
    flexDirection: 'row',
    backgroundColor: cores.superficie,
    borderRadius: raios.md,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 3,
  },
  opcao: {
    flex: 1,
    flexDirection: 'row',
    gap: espacos.xs,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: espacos.sm,
    borderRadius: raios.sm,
  },
  ativo: { backgroundColor: cores.azulPrimario },
  texto: { fontFamily: fontes.sansMedia, fontSize: 13, color: cores.textoSecundario },
  textoAtivo: { color: cores.sobreEscuro, fontFamily: fontes.sansSemi },
  detalhe: {
    fontFamily: fontes.sansSemi,
    fontSize: 10,
    color: cores.verde,
    backgroundColor: cores.verdeSuave,
    paddingHorizontal: 4,
    borderRadius: 4,
    overflow: 'hidden',
  },
})
