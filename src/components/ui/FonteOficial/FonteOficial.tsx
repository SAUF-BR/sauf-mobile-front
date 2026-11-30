import * as WebBrowser from 'expo-web-browser'
import { ExternalLink } from 'lucide-react-native'
import { Pressable, StyleSheet } from 'react-native'
import { cores, espacos } from '@/theme/tokens'
import { Texto } from '../Texto/Texto'

type FonteOficialProps = {
  url: string
  // Antes do domínio (ex.: "Página oficial do curso: uem.br")
  rotulo?: string
}

// "https://www.uem.br/cursos/agronomia" → "uem.br"
function obterDominio(url: string) {
  return url.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0] ?? url
}

// Link para a página de onde o dado veio, aberto no navegador do sistema dentro do app
export function FonteOficial({ url, rotulo = 'Fonte oficial' }: FonteOficialProps) {
  return (
    <Pressable
      onPress={() => void WebBrowser.openBrowserAsync(url)}
      accessibilityRole="link"
      accessibilityHint="Abre a página no navegador"
      hitSlop={espacos.xs}
      style={estilos.fonte}
    >
      <ExternalLink size={13} color={cores.verde} />
      <Texto variante="pequeno" cor="secundario">
        {rotulo}: <Texto variante="pequenoForte" cor="destaque">{obterDominio(url)}</Texto>
      </Texto>
    </Pressable>
  )
}

const estilos = StyleSheet.create({
  fonte: { flexDirection: 'row', alignItems: 'center', gap: espacos.xs + 2, alignSelf: 'flex-start' },
})
