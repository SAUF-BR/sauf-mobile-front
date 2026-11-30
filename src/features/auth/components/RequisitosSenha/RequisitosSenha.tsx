import { Check, Circle } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'
import { Texto } from '@/components/ui/Texto/Texto'
import { cores, espacos } from '@/theme/tokens'
import { REGRAS_SENHA } from '../../utils'

// Requisitos da senha (as mesmas regras da API), sempre à vista e marcados conforme a
// pessoa digita. Usado no cadastro e na troca de senha.
export function RequisitosSenha({ senha }: { senha: string }) {
  return (
    <View style={estilos.regras} accessibilityLabel="Requisitos da senha">
      {REGRAS_SENHA.map((regra) => {
        const cumprida = regra.cumpre(senha ?? '')
        return (
          <View
            key={regra.id}
            style={estilos.regra}
            accessibilityLabel={`${regra.texto}${cumprida ? ', atendido' : ', pendente'}`}
          >
            {cumprida ? <Check size={14} color={cores.verde} /> : <Circle size={14} color={cores.cinza} />}
            <Texto variante="pequeno" cor={cumprida ? 'destaque' : 'secundario'}>
              {regra.texto}
            </Texto>
          </View>
        )
      })}
    </View>
  )
}

const estilos = StyleSheet.create({
  regras: { gap: espacos.xs },
  regra: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
})
