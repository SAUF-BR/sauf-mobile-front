import type { ReactNode } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type PressableProps } from 'react-native'
import { cores, espacos, fontes, raios, tamanhos } from '@/theme/tokens'

type Variante = 'primario' | 'contorno' | 'fantasma' | 'amarelo'

type BotaoProps = Omit<PressableProps, 'children' | 'style'> & {
  children: ReactNode
  variante?: Variante
  tamanho?: 'padrao' | 'pequeno'
  // Ação em andamento: desabilita o botão e mostra o indicador ao lado do texto
  carregando?: boolean
  // Texto durante a ação (ex.: "Entrando…"); sem ele, o texto normal continua
  textoCarregando?: ReactNode
  icone?: ReactNode
  // false: o botão fica do tamanho do texto, em vez de ocupar a largura toda
  larguraTotal?: boolean
}

const corDoTexto: Record<Variante, string> = {
  primario: cores.sobreEscuro,
  amarelo: cores.texto,
  contorno: cores.verde,
  fantasma: cores.verde,
}

export function Botao({
  children,
  variante = 'primario',
  tamanho = 'padrao',
  carregando = false,
  textoCarregando,
  icone,
  larguraTotal = true,
  disabled,
  ...rest
}: BotaoProps) {
  const desabilitado = Boolean(disabled || carregando)
  const cor = corDoTexto[variante]

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: desabilitado, busy: carregando }}
      disabled={desabilitado}
      // As props extras vêm antes do style: o <Link asChild> repassa `style: undefined`,
      // que apagaria o visual do botão
      {...rest}
      style={({ pressed }) => [
        estilos.base,
        estilos[variante],
        tamanho === 'pequeno' && estilos.pequeno,
        !larguraTotal && estilos.ajustado,
        pressed && estilos.pressionado,
        desabilitado && estilos.desabilitado,
      ]}
    >
      <View style={estilos.conteudo}>
        {carregando ? <ActivityIndicator size="small" color={cor} /> : icone}
        <Text style={[estilos.rotulo, tamanho === 'pequeno' && estilos.rotuloPequeno, { color: cor }]}>
          {carregando && textoCarregando ? textoCarregando : children}
        </Text>
      </View>
    </Pressable>
  )
}

const estilos = StyleSheet.create({
  base: {
    minHeight: 50,
    borderRadius: raios.md,
    paddingHorizontal: espacos.lg,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
  pequeno: { minHeight: 38, paddingHorizontal: espacos.md },
  ajustado: { alignSelf: 'flex-start' },
  primario: { backgroundColor: cores.verde },
  amarelo: { backgroundColor: cores.amarelo },
  contorno: { backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.borda },
  fantasma: { backgroundColor: 'transparent' },
  pressionado: { opacity: 0.85 },
  desabilitado: { opacity: 0.5 },
  conteudo: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  rotulo: { fontFamily: fontes.sansSemi, fontSize: tamanhos.corpo },
  rotuloPequeno: { fontSize: tamanhos.pequeno },
})
