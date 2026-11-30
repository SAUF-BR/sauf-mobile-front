import { Heart } from 'lucide-react-native'
import { Pressable, StyleSheet, Text } from 'react-native'
import { cores, espacos, fontes, raios } from '@/theme/tokens'

type BotaoFavoritoProps = {
  ativo: boolean
  // Nome do item, usado no rótulo acessível (ex.: "Biomedicina")
  nomeItem: string
  onAlternar: () => void
  disabled?: boolean
  // Botão largo com texto ("Salvo"), em vez do círculo só com o coração
  comTexto?: boolean
  // O coração abre uma janela em vez de alternar na hora (escolher as universidades do curso)
  abreJanela?: boolean
}

export function BotaoFavorito({
  ativo,
  nomeItem,
  onAlternar,
  disabled,
  comTexto = false,
  abreJanela = false,
}: BotaoFavoritoProps) {
  const rotulo = abreJanela
    ? `${ativo ? 'Ver favoritos de' : 'Favoritar'} ${nomeItem}: escolher as universidades`
    : ativo
      ? `Remover ${nomeItem} dos favoritos`
      : `Favoritar ${nomeItem}`

  return (
    <Pressable
      onPress={onAlternar}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={abreJanela ? undefined : { selected: ativo }}
      hitSlop={espacos.sm}
      style={({ pressed }) => [
        comTexto ? estilos.largo : estilos.circulo,
        pressed && estilos.pressionado,
        disabled && estilos.desabilitado,
      ]}
    >
      <Heart
        size={comTexto ? 16 : 15}
        color={ativo ? cores.amarelo : cores.textoSecundario}
        fill={ativo ? cores.amarelo : 'transparent'}
      />
      {comTexto ? <Text style={estilos.texto}>{ativo ? 'Salvo' : 'Salvar nos favoritos'}</Text> : null}
    </Pressable>
  )
}

const estilos = StyleSheet.create({
  circulo: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: cores.superficie,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: cores.borda,
  },
  largo: {
    minHeight: 50,
    flexDirection: 'row',
    gap: espacos.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: raios.md,
    borderWidth: 1,
    borderColor: cores.verde,
    backgroundColor: cores.superficie,
  },
  texto: { fontFamily: fontes.sansSemi, fontSize: 15, color: cores.verde },
  pressionado: { opacity: 0.8 },
  desabilitado: { opacity: 0.5 },
})
