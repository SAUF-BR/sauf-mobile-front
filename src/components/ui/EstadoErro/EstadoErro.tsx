import { CircleAlert, RefreshCw } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'
import { cores, espacos } from '@/theme/tokens'
import { Botao } from '../Botao/Botao'
import { Texto } from '../Texto/Texto'

type EstadoErroProps = {
  titulo?: string
  descricao?: string
  // Sem onTentarDeNovo, o botão não aparece
  onTentarDeNovo?: () => void
  tentando?: boolean
  compacto?: boolean
}

export function EstadoErro({
  titulo = 'Não foi possível carregar',
  descricao = 'Verifique sua conexão e tente novamente em instantes.',
  onTentarDeNovo,
  tentando = false,
  compacto = false,
}: EstadoErroProps) {
  return (
    <View style={[estilos.erro, compacto && estilos.compacto]} accessibilityRole="alert">
      <CircleAlert size={28} color={cores.erro} />
      <View style={estilos.textos}>
        <Texto variante="corpoForte" centro>
          {titulo}
        </Texto>
        <Texto variante="pequeno" cor="secundario" centro>
          {descricao}
        </Texto>
      </View>
      {onTentarDeNovo ? (
        <Botao
          variante="contorno"
          larguraTotal={false}
          onPress={onTentarDeNovo}
          carregando={tentando}
          textoCarregando="Tentando…"
          icone={<RefreshCw size={16} color={cores.verde} />}
        >
          Tentar de novo
        </Botao>
      ) : null}
    </View>
  )
}

const estilos = StyleSheet.create({
  erro: {
    flex: 1,
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    gap: espacos.md,
    padding: espacos.lg,
  },
  compacto: { flex: 0, minHeight: 0, paddingVertical: espacos.md },
  textos: { gap: espacos.xs, alignItems: 'center' },
})
