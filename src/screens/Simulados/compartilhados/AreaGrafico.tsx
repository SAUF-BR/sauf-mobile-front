import { type ReactNode, useState } from 'react'
import { View } from 'react-native'

type AreaGraficoProps = {
  altura: number
  // Recebe a largura disponível, medida no layout (os gráficos do gifted-charts pedem largura fixa)
  children: (largura: number) => ReactNode
}

// Mede o espaço do card antes de desenhar o gráfico, para ele ocupar a largura certa em qualquer tela
export function AreaGrafico({ altura, children }: AreaGraficoProps) {
  const [largura, setLargura] = useState(0)

  return (
    <View
      style={{ minHeight: altura }}
      onLayout={(evento) => setLargura(Math.floor(evento.nativeEvent.layout.width))}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {largura > 0 ? children(largura) : null}
    </View>
  )
}
