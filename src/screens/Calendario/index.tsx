import * as WebBrowser from 'expo-web-browser'
import { ChevronLeft, ChevronRight } from 'lucide-react-native'
import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { CabecalhoTela } from '@/components/ui/CabecalhoTela/CabecalhoTela'
import { Card } from '@/components/ui/Card/Card'
import { EstadoErro } from '@/components/ui/EstadoErro/EstadoErro'
import { Tag } from '@/components/ui/Tag/Tag'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import {
  agruparEventosPorDia,
  contarEventosPorTipo,
  eventosDoMes,
  formatarDiaSemanaExtenso,
  formatarPeriodo,
  ROTULO_TIPO_EVENTO,
  TIPOS_EVENTO,
  useEventosDoAno,
  type EventoCalendario,
  type TipoEvento,
} from '@/features/calendario'
import { formatarMesAno, obterAnoMes, obterHojeIso, somarMeses, type AnoMes } from '@/lib/utils'
import { cores, espacos, fontes, raios } from '@/theme/tokens'
import { COR_TIPO, GradeMensal } from './components/GradeMensal'

const FUNDO_TIPO: Record<TipoEvento, string> = {
  inscricao: cores.eventoInscricaoFundo,
  prova: cores.eventoProvaFundo,
  resultado: cores.eventoResultadoFundo,
  feira: cores.eventoFeiraFundo,
  outro: cores.eventoOutroFundo,
}

const TIPOS_DO_FILTRO: TipoEvento[] = ['inscricao', 'prova', 'resultado', 'feira']

function CardEvento({ evento }: { evento: EventoCalendario }) {
  return (
    <Pressable
      onPress={() => void WebBrowser.openBrowserAsync(evento.fonteUrl)}
      accessibilityRole="link"
      accessibilityHint="Abre a fonte oficial da data"
      style={[estilos.evento, { backgroundColor: FUNDO_TIPO[evento.tipo], borderLeftColor: COR_TIPO[evento.tipo] }]}
    >
      <Texto variante="corpoForte">{evento.titulo}</Texto>
      <Texto variante="pequeno" cor="secundario">
        {[evento.instituicao?.sigla ?? evento.instituicao?.nome, formatarPeriodo(evento)].filter(Boolean).join(' · ')}
      </Texto>
    </Pressable>
  )
}

export function Calendario() {
  const hojeIso = obterHojeIso()
  const [anoMes, setAnoMes] = useState<AnoMes>(() => obterAnoMes(hojeIso))
  const [diaSelecionado, setDiaSelecionado] = useState(hojeIso)
  const [tiposVisiveis, setTiposVisiveis] = useState<Set<TipoEvento>>(() => new Set(TIPOS_EVENTO))
  const consulta = useEventosDoAno(anoMes.ano)

  const eventosFiltrados = (consulta.data ?? []).filter((evento) => tiposVisiveis.has(evento.tipo))
  const eventosNoMes = eventosDoMes(consulta.data ?? [], anoMes)
  const contagem = contarEventosPorTipo(eventosNoMes)
  const eventosPorDia = agruparEventosPorDia(eventosFiltrados, anoMes)
  const eventosDoDia = eventosPorDia.get(diaSelecionado) ?? []
  const proximos = eventosDoMes(eventosFiltrados, anoMes)
    .filter((evento) => (evento.fim ?? evento.inicio) > diaSelecionado)
    .slice(0, 5)

  function mudarMes(quantidade: number) {
    const novo = somarMeses(anoMes, quantidade)
    setAnoMes(novo)
    setDiaSelecionado(`${novo.ano}-${String(novo.mes).padStart(2, '0')}-01`)
  }

  function alternarTipo(tipo: TipoEvento) {
    setTiposVisiveis((atuais) => {
      const proximosTipos = new Set(atuais)
      if (proximosTipos.has(tipo)) proximosTipos.delete(tipo)
      else proximosTipos.add(tipo)
      return proximosTipos
    })
  }

  return (
    <Tela semPadding atualizando={consulta.isRefetching} onAtualizar={() => void consulta.refetch()}>
      <CabecalhoTela
        titulo="Calendário acadêmico"
        descricao="Vestibulares, inscrições, provas e resultados em um só lugar. Cada data vem do edital oficial e pode mudar."
      >
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.filtros}>
          {TIPOS_DO_FILTRO.map((tipo) => {
            const ativo = tiposVisiveis.has(tipo)
            return (
              <Pressable
                key={tipo}
                onPress={() => alternarTipo(tipo)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: ativo }}
                style={[estilos.filtro, ativo ? { backgroundColor: COR_TIPO[tipo], borderColor: COR_TIPO[tipo] } : null]}
              >
                <View style={[estilos.pontoFiltro, { backgroundColor: ativo ? cores.superficie : COR_TIPO[tipo] }]} />
                <Texto variante="pequenoForte" style={{ color: ativo ? cores.sobreEscuro : cores.texto }}>
                  {ROTULO_TIPO_EVENTO[tipo].split(' ')[0]} {contagem[tipo]}
                </Texto>
              </Pressable>
            )
          })}
        </ScrollView>
      </CabecalhoTela>

      <View style={estilos.conteudo}>
        <View style={estilos.navegacao}>
          <Pressable onPress={() => mudarMes(-1)} accessibilityLabel="Mês anterior" style={estilos.seta} hitSlop={espacos.sm}>
            <ChevronLeft size={18} color={cores.texto} />
          </Pressable>
          <Texto variante="titulo">{formatarMesAno(anoMes)}</Texto>
          <Pressable onPress={() => mudarMes(1)} accessibilityLabel="Próximo mês" style={estilos.seta} hitSlop={espacos.sm}>
            <ChevronRight size={18} color={cores.texto} />
          </Pressable>
        </View>

        {consulta.isError && !consulta.data ? (
          <EstadoErro
            compacto
            titulo="Não foi possível carregar o calendário"
            descricao={consulta.error.message}
            onTentarDeNovo={() => void consulta.refetch()}
            tentando={consulta.isFetching}
          />
        ) : (
          <View style={consulta.isPlaceholderData || consulta.isPending ? estilos.carregando : undefined}>
            <GradeMensal
              anoMes={anoMes}
              eventosPorDia={eventosPorDia}
              hojeIso={hojeIso}
              diaSelecionado={diaSelecionado}
              onSelecionar={setDiaSelecionado}
            />
          </View>
        )}

        <View style={estilos.dia}>
          <View style={estilos.cabecalhoDia}>
            <Texto variante="titulo" style={estilos.primeiraMaiuscula}>
              {formatarDiaSemanaExtenso(diaSelecionado)}
            </Texto>
            {diaSelecionado === hojeIso ? <Tag>HOJE</Tag> : null}
          </View>
          {eventosDoDia.length === 0 ? (
            <Texto variante="pequeno" cor="secundario">
              Nenhuma data neste dia.
            </Texto>
          ) : (
            eventosDoDia.map((evento) => <CardEvento key={evento.id} evento={evento} />)
          )}
        </View>

        {proximos.length > 0 ? (
          <Card>
            <Texto variante="rotulo" cor="secundario">
              Próximos dias
            </Texto>
            {proximos.map((evento) => (
              <Pressable key={evento.id} onPress={() => setDiaSelecionado(evento.inicio > diaSelecionado ? evento.inicio : diaSelecionado)} style={estilos.proximo}>
                <Texto variante="pequeno" cor="secundario" style={estilos.dataProximo}>
                  {evento.inicio.slice(8, 10)}/{evento.inicio.slice(5, 7)}
                </Texto>
                <View style={[estilos.pontoFiltro, { backgroundColor: COR_TIPO[evento.tipo] }]} />
                <Texto variante="pequeno" style={estilos.flex} numberOfLines={1}>
                  {evento.titulo}
                </Texto>
              </Pressable>
            ))}
          </Card>
        ) : null}
      </View>
    </Tela>
  )
}

const estilos = StyleSheet.create({
  filtros: { gap: espacos.sm, paddingTop: espacos.xs },
  filtro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.xs + 2,
    paddingHorizontal: espacos.md - 4,
    paddingVertical: espacos.xs + 2,
    borderRadius: raios.total,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  pontoFiltro: { width: 7, height: 7, borderRadius: 4 },
  conteudo: { padding: espacos.md, gap: espacos.lg, paddingBottom: espacos.xl },
  navegacao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  seta: {
    width: 36,
    height: 36,
    borderRadius: raios.md,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
    alignItems: 'center',
    justifyContent: 'center',
  },
  carregando: { opacity: 0.5 },
  dia: { gap: espacos.sm + 2 },
  cabecalhoDia: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  primeiraMaiuscula: { textTransform: 'capitalize', flex: 1 },
  evento: { borderLeftWidth: 3, borderRadius: raios.md, padding: espacos.md - 4, gap: 2 },
  proximo: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm + 2, paddingVertical: espacos.xs },
  dataProximo: { width: 42, fontFamily: fontes.sansMedia },
  flex: { flex: 1 },
})
