import { useState } from 'react'
import { Pressable, StyleSheet } from 'react-native'
import { cores, espacos, fontes } from '@/theme/tokens'
import { CampoTexto, type CampoTextoProps } from '../CampoTexto/CampoTexto'
import { Texto } from '../Texto/Texto'

export function CampoSenha(props: Omit<CampoTextoProps, 'secureTextEntry' | 'direita'>) {
  const [visivel, setVisivel] = useState(false)

  return (
    <CampoTexto
      secureTextEntry={!visivel}
      autoCapitalize="none"
      autoCorrect={false}
      direita={
        <Pressable
          onPress={() => setVisivel((atual) => !atual)}
          hitSlop={espacos.sm}
          accessibilityRole="button"
          accessibilityLabel={visivel ? 'Esconder senha' : 'Mostrar senha'}
        >
          <Texto variante="pequeno" style={estilos.acao}>
            {visivel ? 'Esconder' : 'Mostrar'}
          </Texto>
        </Pressable>
      }
      {...props}
    />
  )
}

const estilos = StyleSheet.create({
  acao: { color: cores.textoSecundario, fontFamily: fontes.sansMedia },
})
