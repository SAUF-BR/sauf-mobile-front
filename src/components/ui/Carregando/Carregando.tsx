import { useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { cores, espacos } from '@/theme/tokens'
import { Texto } from '../Texto/Texto'

type CarregandoProps = {
  mensagem?: string
  // 'compacto' cabe dentro de um card ou seção; o padrão ocupa a área da tela
  compacto?: boolean
  // Só aparece depois de um instante: respostas rápidas não fazem a tela piscar
  atraso?: boolean
}

const ATRASO_MS = 250

export function Carregando({ mensagem = 'Carregando…', compacto = false, atraso = false }: CarregandoProps) {
  const [visivel, setVisivel] = useState(!atraso)

  useEffect(() => {
    if (!atraso) return
    const temporizador = setTimeout(() => setVisivel(true), ATRASO_MS)
    return () => clearTimeout(temporizador)
  }, [atraso])

  return (
    <View style={[estilos.carregando, compacto && estilos.compacto]} accessibilityRole="progressbar">
      {visivel ? (
        <>
          <ActivityIndicator color={cores.verde} />
          <Texto variante="pequeno" cor="secundario">
            {mensagem}
          </Texto>
        </>
      ) : null}
    </View>
  )
}

const estilos = StyleSheet.create({
  carregando: {
    flex: 1,
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    gap: espacos.sm,
  },
  compacto: { flex: 0, minHeight: 96 },
})
