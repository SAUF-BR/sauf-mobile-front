import type { ComponentRef, ReactNode, Ref } from 'react'
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native'
import { cores, espacos, fontes, raios, tamanhos } from '@/theme/tokens'
import { Texto } from '../Texto/Texto'

export type CampoTextoProps = TextInputProps & {
  rotulo?: string
  erro?: string
  // Conteúdo ao lado do rótulo (ex.: "Esqueci minha senha")
  acaoRotulo?: ReactNode
  // Conteúdo dentro do campo, à direita (ex.: "Mostrar")
  direita?: ReactNode
  esquerda?: ReactNode
  ref?: Ref<ComponentRef<typeof TextInput>>
}

export function CampoTexto({ rotulo, erro, acaoRotulo, direita, esquerda, style, ref, ...rest }: CampoTextoProps) {
  return (
    <View style={estilos.campo}>
      {(rotulo || acaoRotulo) && (
        <View style={estilos.linhaRotulo}>
          {rotulo ? (
            <Texto variante="pequeno" cor="secundario">
              {rotulo}
            </Texto>
          ) : (
            <View />
          )}
          {acaoRotulo}
        </View>
      )}
      <View style={[estilos.caixa, erro ? estilos.caixaErro : null]}>
        {esquerda}
        <TextInput
          ref={ref}
          placeholderTextColor={cores.cinza}
          style={[estilos.entrada, style]}
          accessibilityLabel={rotulo}
          {...rest}
        />
        {direita}
      </View>
      {erro ? (
        <Texto variante="pequeno" cor="erro" accessibilityLiveRegion="polite">
          {erro}
        </Texto>
      ) : null}
    </View>
  )
}

const estilos = StyleSheet.create({
  campo: { gap: espacos.xs + 2 },
  linhaRotulo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  caixa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.sm,
    minHeight: 50,
    borderRadius: raios.md,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
    paddingHorizontal: espacos.md,
  },
  caixaErro: { borderColor: cores.erro },
  entrada: {
    flex: 1,
    fontFamily: fontes.sans,
    fontSize: tamanhos.corpo,
    color: cores.texto,
    paddingVertical: espacos.sm,
  },
})
