import { router } from 'expo-router'
import { Search } from 'lucide-react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Botao } from '@/components/ui/Botao/Botao'
import { CampoTexto } from '@/components/ui/CampoTexto/CampoTexto'
import { Chip } from '@/components/ui/Chip/Chip'
import { Texto } from '@/components/ui/Texto/Texto'
import { ROTAS } from '@/routes/paths'
import { cores, espacos } from '@/theme/tokens'
import { BUSCAS_POPULARES } from '../conteudo'

export function HeroBusca({ primeiroNome }: { primeiroNome?: string }) {
  const [termo, setTermo] = useState('')

  function buscar(texto = termo) {
    const limpo = texto.trim()
    router.push(limpo ? ROTAS.busca(limpo) : ROTAS.cursos)
  }

  return (
    <View style={estilos.hero}>
      {primeiroNome ? (
        <Texto variante="rotulo" cor="secundario">
          Olá, {primeiroNome}
        </Texto>
      ) : null}

      <Texto variante="tituloTela" accessibilityRole="header" style={estilos.titulo}>
        Escolha seu futuro com{' '}
        <Texto variante="tituloTela" italico cor="destaque" style={estilos.titulo}>
          informação, não achismo.
        </Texto>
      </Texto>

      {/* A busca da Home procura só cursos (o texto do campo avisa) */}
      <CampoTexto
        value={termo}
        onChangeText={setTermo}
        placeholder="Busque um curso pelo nome"
        accessibilityLabel="Buscar cursos"
        returnKeyType="search"
        onSubmitEditing={() => buscar()}
        esquerda={<Search size={16} color={cores.cinza} />}
      />
      <Botao onPress={() => buscar()}>Buscar</Botao>

      <View style={estilos.populares}>
        <Texto variante="pequeno" cor="secundario">
          Populares
        </Texto>
        <View style={estilos.chips}>
          {BUSCAS_POPULARES.map((popular) => (
            <Chip key={popular} onPress={() => buscar(popular)}>
              {popular}
            </Chip>
          ))}
        </View>
      </View>
    </View>
  )
}

const estilos = StyleSheet.create({
  hero: { backgroundColor: cores.creme, padding: espacos.md, paddingTop: espacos.lg, gap: espacos.md - 4 },
  titulo: { fontSize: 32, lineHeight: 36 },
  populares: { gap: espacos.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacos.sm },
})
