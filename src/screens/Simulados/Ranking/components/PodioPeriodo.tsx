import { Lock } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'
import { Avatar } from '@/components/ui/Avatar/Avatar'
import { Texto } from '@/components/ui/Texto/Texto'
import { formatarInteiro } from '@/lib/utils'
import { cores, espacos, fontes, raios } from '@/theme/tokens'
import { formatarHoras } from '../../compartilhados/conteudo'
import type { ParticipantePodio } from '../conteudo'

type PodioPeriodoProps = {
  titulo: string
  totalParticipantes: number
  podio: ParticipantePodio[]
  // Posições ocupadas por quem não aparece em público (sem permissão ou menor de idade)
  privadas: number[]
}

type Lugar = { posicao: number; participante: ParticipantePodio | null }

// Ordem visual do pódio: 2º à esquerda, 1º no centro (mais alto), 3º à direita
const ORDEM_VISUAL = [2, 1, 3]
const ALTURA_DEGRAU: Record<number, number> = { 1: 140, 2: 104, 3: 84 }

function LugarPodio({ posicao, participante }: Lugar) {
  const primeiro = posicao === 1
  const leitura = participante
    ? `${posicao}º lugar: ${participante.nome}, ${participante.cidade}, ${participante.uf}, ${formatarHoras(participante.segundos)}`
    : `${posicao}º lugar: perfil privado`

  return (
    <View style={estilos.lugar} accessible accessibilityLabel={leitura}>
      <View style={estilos.pessoa}>
        {participante ? (
          <>
            <Avatar
              nome={participante.nome}
              fotoUrl={participante.fotoUrl}
              tamanho={primeiro ? 60 : 48}
              cor={primeiro ? 'amarelo' : 'neutro'}
            />
            <Texto variante="pequenoForte" cor="claro" numberOfLines={1} centro>
              {participante.nome}
            </Texto>
            <Texto variante="pequeno" cor="claroSuave" numberOfLines={1} centro>
              {participante.cidade}, {participante.uf}
            </Texto>
          </>
        ) : (
          <>
            <View style={estilos.avatarPrivado}>
              <Lock size={18} color={cores.sobreEscuroSuave} />
            </View>
            <Texto variante="pequenoForte" cor="claro" centro>
              Privado
            </Texto>
            <Texto variante="pequeno" cor="claroSuave" centro>
              perfil oculto
            </Texto>
          </>
        )}
      </View>

      <View style={[estilos.degrau, { height: ALTURA_DEGRAU[posicao] }, primeiro && estilos.degrauPrimeiro]}>
        <Texto style={[estilos.numero, primeiro && estilos.textoPrimeiro]}>{posicao}</Texto>
        {participante ? (
          <Texto variante="pequenoForte" style={primeiro ? estilos.textoPrimeiro : estilos.textoClaro}>
            {formatarHoras(participante.segundos)}
          </Texto>
        ) : null}
        {participante && primeiro ? (
          <Texto variante="pequeno" style={estilos.textoPrimeiro}>
            {participante.simulados} {participante.simulados === 1 ? 'simulado' : 'simulados'}
          </Texto>
        ) : null}
      </View>
    </View>
  )
}

export function PodioPeriodo({ titulo, totalParticipantes, podio, privadas }: PodioPeriodoProps) {
  const lugares: Lugar[] = [
    ...podio.map((participante) => ({ posicao: participante.posicao, participante })),
    ...privadas.map((posicao) => ({ posicao, participante: null })),
  ]
  const ordenados = ORDEM_VISUAL.map((posicao) => lugares.find((lugar) => lugar.posicao === posicao)).filter(
    (lugar): lugar is Lugar => lugar !== undefined,
  )

  return (
    <View style={estilos.painel}>
      <View style={estilos.topo}>
        <Texto variante="titulo" cor="claro">
          {titulo}
        </Texto>
        <Texto variante="pequeno" cor="claroSuave">
          Quem passou mais tempo em simulados · {formatarInteiro(totalParticipantes)}{' '}
          {totalParticipantes === 1 ? 'participante' : 'participantes'}
        </Texto>
      </View>

      {ordenados.length === 0 ? (
        <Texto variante="pequeno" cor="claroSuave">
          Ainda não há participantes neste período.
        </Texto>
      ) : (
        <View style={estilos.podio}>
          {ordenados.map((lugar) => (
            <LugarPodio key={lugar.posicao} {...lugar} />
          ))}
        </View>
      )}
    </View>
  )
}

const estilos = StyleSheet.create({
  painel: {
    gap: espacos.lg,
    paddingTop: espacos.lg,
    paddingHorizontal: espacos.md,
    paddingBottom: espacos.md,
    borderRadius: raios.lg,
    backgroundColor: cores.azulPrimario,
  },
  topo: { gap: espacos.xs },
  podio: { flexDirection: 'row', alignItems: 'flex-end', gap: espacos.sm },
  lugar: { flex: 1, gap: espacos.sm },
  pessoa: { alignItems: 'center', gap: 2 },
  avatarPrivado: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.azulSecundario,
  },
  degrau: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderTopLeftRadius: raios.md,
    borderTopRightRadius: raios.md,
    backgroundColor: cores.azulSecundario,
  },
  degrauPrimeiro: { backgroundColor: cores.amarelo },
  numero: { fontFamily: fontes.sansNegrito, fontSize: 26, color: cores.sobreEscuro },
  textoPrimeiro: { color: cores.texto },
  textoClaro: { color: cores.sobreEscuro },
})
