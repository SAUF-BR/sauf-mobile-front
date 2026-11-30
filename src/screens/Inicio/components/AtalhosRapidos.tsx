import { Link, router } from 'expo-router'
import { GraduationCap, Lightbulb } from 'lucide-react-native'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { Chip } from '@/components/ui/Chip/Chip'
import { Texto } from '@/components/ui/Texto/Texto'
import { useTotalCursos } from '@/features/cursos'
import { cores, espacos, raios } from '@/theme/tokens'
import { ATALHOS_SIMPLES, montarAtalhosDestaque } from '../conteudo'

export function AtalhosRapidos() {
  const { data: totalCursos } = useTotalCursos()
  const destaques = montarAtalhosDestaque({ totalCursos })

  return (
    <View style={estilos.atalhos}>
      <View style={estilos.destaques}>
        {destaques.map((atalho) => {
          const Icone = atalho.variante === 'verde' ? GraduationCap : Lightbulb
          return (
            // router.navigate em vez de <Link asChild>, que descarta o style em função do Pressable
            <Pressable
              key={atalho.id}
              onPress={() => router.navigate(atalho.para)}
              accessibilityRole="link"
              style={({ pressed }) => [estilos.destaque, estilos[atalho.variante], pressed && estilos.pressionado]}
            >
              <View style={[estilos.icone, atalho.variante === 'azul' && estilos.iconeAmarelo]}>
                <Icone size={16} color={atalho.variante === 'azul' ? cores.azulPrimario : cores.sobreEscuro} />
              </View>
              <View>
                <Texto variante="corpoForte" cor="claro">
                  {atalho.titulo}
                </Texto>
                {atalho.descricao ? (
                  <Texto variante="pequeno" cor="claroSuave">
                    {atalho.descricao}
                  </Texto>
                ) : null}
              </View>
            </Pressable>
          )
        })}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.chips}>
        {ATALHOS_SIMPLES.map((atalho) => (
          <Link key={atalho.id} href={atalho.para} asChild>
            <Chip>{atalho.titulo}</Chip>
          </Link>
        ))}
      </ScrollView>
    </View>
  )
}

const estilos = StyleSheet.create({
  atalhos: { gap: espacos.md - 4 },
  destaques: { flexDirection: 'row', gap: espacos.md - 4 },
  destaque: { flex: 1, borderRadius: raios.lg, padding: espacos.md - 2, gap: espacos.md, minHeight: 110, justifyContent: 'space-between' },
  verde: { backgroundColor: cores.verde },
  azul: { backgroundColor: cores.azulPrimario },
  pressionado: { opacity: 0.9 },
  icone: {
    width: 28,
    height: 28,
    borderRadius: raios.sm,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconeAmarelo: { backgroundColor: cores.amarelo },
  chips: { gap: espacos.sm },
})
