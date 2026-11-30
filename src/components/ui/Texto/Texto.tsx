import { StyleSheet, Text, type TextProps } from 'react-native'
import { cores, fontes, tamanhos } from '@/theme/tokens'

type Variante =
  | 'tituloTela'
  | 'titulo'
  | 'subtitulo'
  | 'corpo'
  | 'corpoForte'
  | 'pequeno'
  | 'pequenoForte'
  | 'rotulo'
  | 'numero'
  | 'numeroGrande'

type Cor = 'padrao' | 'secundario' | 'claro' | 'claroSuave' | 'destaque' | 'azul' | 'erro' | 'amareloEscuro'

type TextoProps = TextProps & {
  variante?: Variante
  cor?: Cor
  italico?: boolean
  centro?: boolean
}

/**
 * Todo texto do app passa por aqui: fonte, tamanho e cor saem dos tokens.
 * `italico` só muda o título serifado (o "informação, não achismo" da Home).
 */
export function Texto({
  variante = 'corpo',
  cor = 'padrao',
  italico = false,
  centro = false,
  style,
  ...rest
}: TextoProps) {
  return (
    <Text
      style={[
        estilos[variante],
        estilosCor[cor],
        italico && estilos.italico,
        centro && estilos.centro,
        style,
      ]}
      {...rest}
    />
  )
}

const estilos = StyleSheet.create({
  tituloTela: { fontFamily: fontes.serif, fontSize: tamanhos.tituloGrande, lineHeight: 34 },
  titulo: { fontFamily: fontes.serif, fontSize: tamanhos.titulo, lineHeight: 28 },
  subtitulo: { fontFamily: fontes.sansSemi, fontSize: tamanhos.destaque, lineHeight: 22 },
  corpo: { fontFamily: fontes.sans, fontSize: tamanhos.corpo, lineHeight: 22 },
  corpoForte: { fontFamily: fontes.sansSemi, fontSize: tamanhos.corpo, lineHeight: 22 },
  pequeno: { fontFamily: fontes.sans, fontSize: tamanhos.pequeno, lineHeight: 18 },
  pequenoForte: { fontFamily: fontes.sansSemi, fontSize: tamanhos.pequeno, lineHeight: 18 },
  rotulo: {
    fontFamily: fontes.sansSemi,
    fontSize: tamanhos.legenda,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  numero: { fontFamily: fontes.sansNegrito, fontSize: tamanhos.destaque + 3 },
  numeroGrande: { fontFamily: fontes.sansNegrito, fontSize: tamanhos.numero },
  italico: { fontFamily: fontes.serifItalico },
  centro: { textAlign: 'center' },
})

const estilosCor = StyleSheet.create({
  padrao: { color: cores.texto },
  secundario: { color: cores.textoSecundario },
  claro: { color: cores.sobreEscuro },
  claroSuave: { color: cores.sobreEscuroSuave },
  destaque: { color: cores.verde },
  azul: { color: cores.azulPrimario },
  erro: { color: cores.erro },
  amareloEscuro: { color: cores.amareloEscuro },
})
