import { memo } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Texto } from '@/components/ui/Texto/Texto'
import type { EventoCalendario, TipoEvento } from '@/features/calendario'
import { montarGradeDoMes, obterDiasDaSemana, type AnoMes } from '@/lib/utils'
import { cores, espacos, fontes } from '@/theme/tokens'

export const COR_TIPO: Record<TipoEvento, string> = {
  inscricao: cores.eventoInscricao,
  prova: cores.eventoProva,
  resultado: cores.eventoResultado,
  feira: cores.eventoFeira,
  outro: cores.eventoOutro,
}

type GradeMensalProps = {
  anoMes: AnoMes
  eventosPorDia: Map<string, EventoCalendario[]>
  hojeIso: string
  diaSelecionado: string
  onSelecionar: (dataIso: string) => void
}

// Os dias vêm do montarGradeDoMes (mesma regra do web); cada dia mostra um ponto por tipo de evento
export const GradeMensal = memo(function GradeMensal({ anoMes, eventosPorDia, hojeIso, diaSelecionado, onSelecionar }: GradeMensalProps) {
  const dias = montarGradeDoMes(anoMes)
  const diasDaSemana = obterDiasDaSemana()

  return (
    <View>
      <View style={estilos.semana}>
        {diasDaSemana.map((dia, indice) => (
          <Texto key={indice} variante="rotulo" cor="secundario" style={estilos.cabecalhoDia}>
            {dia.charAt(0)}
          </Texto>
        ))}
      </View>
      <View style={estilos.grade}>
        {dias.map((dia) => {
          const eventos = dia.doMesAtual ? (eventosPorDia.get(dia.dataIso) ?? []) : []
          const tipos = [...new Set(eventos.map((evento) => evento.tipo))].slice(0, 3)
          const selecionado = dia.dataIso === diaSelecionado
          const hoje = dia.dataIso === hojeIso

          return (
            <Pressable
              key={dia.dataIso}
              onPress={() => onSelecionar(dia.dataIso)}
              disabled={!dia.doMesAtual}
              accessibilityRole="button"
              accessibilityState={{ selected: selecionado }}
              accessibilityLabel={`${dia.dia}${eventos.length ? `, ${eventos.length} eventos` : ''}`}
              style={estilos.celula}
            >
              <View style={[estilos.dia, hoje && estilos.hoje, selecionado && estilos.selecionado]}>
                <Texto
                  variante="pequeno"
                  style={[
                    !dia.doMesAtual && estilos.foraDoMes,
                    selecionado && estilos.textoSelecionado,
                  ]}
                >
                  {dia.dia}
                </Texto>
                <View style={estilos.pontos}>
                  {tipos.map((tipo) => (
                    <View key={tipo} style={[estilos.ponto, { backgroundColor: selecionado ? cores.amarelo : COR_TIPO[tipo] }]} />
                  ))}
                </View>
              </View>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
})

const estilos = StyleSheet.create({
  semana: { flexDirection: 'row', marginBottom: espacos.xs },
  cabecalhoDia: { flex: 1, textAlign: 'center' },
  grade: { flexDirection: 'row', flexWrap: 'wrap' },
  celula: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 3 },
  dia: { width: 40, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 3 },
  hoje: { borderWidth: 1, borderColor: cores.verde },
  selecionado: { backgroundColor: cores.verde },
  foraDoMes: { color: cores.cinza },
  textoSelecionado: { color: cores.sobreEscuro, fontFamily: fontes.sansNegrito },
  pontos: { flexDirection: 'row', gap: 2, height: 5 },
  ponto: { width: 5, height: 5, borderRadius: 3 },
})
