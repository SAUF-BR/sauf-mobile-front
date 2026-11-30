import { Link, Stack, useLocalSearchParams } from 'expo-router'
import * as WebBrowser from 'expo-web-browser'
import { Check, Minus } from 'lucide-react-native'
import { Linking, Pressable, StyleSheet, View } from 'react-native'
import { AvisoErro } from '@/components/ui/AvisoErro/AvisoErro'
import { BarraProgresso } from '@/components/ui/BarraProgresso/BarraProgresso'
import { Botao } from '@/components/ui/Botao/Botao'
import { Card } from '@/components/ui/Card/Card'
import { Carregando } from '@/components/ui/Carregando/Carregando'
import { EstadoErro } from '@/components/ui/EstadoErro/EstadoErro'
import { Imagem } from '@/components/ui/Imagem/Imagem'
import { Secao } from '@/components/ui/Secao/Secao'
import { Tag } from '@/components/ui/Tag/Tag'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import { BotaoFavorito, useFavoritarUniversidade } from '@/features/favoritos'
import {
  ehUniversidadeNaoEncontrada,
  ROTULO_TIPO_UNIVERSIDADE,
  useUniversidade,
  type EnderecoSede,
  type ProximoPrazo,
} from '@/features/universidades'
import { ESTADOS_BR, formatarDataExtenso, formatarInteiro } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, raios } from '@/theme/tokens'

const ROTULO_MODALIDADE_DETALHE = { presencial: 'Presencial', semipresencial: 'Semipresencial', ead: 'A distância (EaD)' } as const
const UM_DIA_MS = 24 * 60 * 60 * 1000

function diasAte(dataIso: string) {
  const agora = new Date()
  const hoje = Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate())
  return Math.round((Date.parse(dataIso) - hoje) / UM_DIA_MS)
}

function linhaEndereco({ logradouro, numero, complemento, bairro }: EnderecoSede) {
  const rua = [logradouro, numero].filter(Boolean).join(', ')
  return [rua, complemento, bairro].filter(Boolean).join(' · ')
}

function PainelPrazo({ prazo }: { prazo: ProximoPrazo | null }) {
  const dias = prazo ? diasAte(prazo.data) : null
  if (!prazo || dias === null || dias < 0) return null

  return (
    <Card fundo="amarelo">
      <Texto variante="corpoForte">Próximo prazo</Texto>
      <Texto variante="pequeno" cor="secundario">
        {prazo.titulo} · inscrições até {formatarDataExtenso(prazo.data)}.
      </Texto>
      <View style={estilos.linha}>
        <View style={estilos.pontoAlerta} />
        <Texto variante="pequenoForte" cor="amareloEscuro">
          {dias === 0 ? 'Encerra hoje' : dias === 1 ? 'Encerra amanhã' : `Encerra em ${dias} dias`}
        </Texto>
      </View>
      {prazo.editalUrl ? (
        <Botao onPress={() => void WebBrowser.openBrowserAsync(prazo.editalUrl as string)}>Ver edital</Botao>
      ) : null}
    </Card>
  )
}

export function UniversidadeDetalhe() {
  const { universidadeId } = useLocalSearchParams<{ universidadeId: string }>()
  const consulta = useUniversidade(universidadeId ?? '')
  const favoritos = useFavoritarUniversidade()
  const universidade = consulta.data
  const naoEncontrada = !universidadeId || ehUniversidadeNaoEncontrada(consulta.error)

  if (consulta.isPending && !naoEncontrada) return <Carregando mensagem="Carregando universidade…" atraso />
  if (consulta.isError && !naoEncontrada) {
    return (
      <EstadoErro
        titulo="Não foi possível carregar a universidade"
        descricao={consulta.error.message}
        onTentarDeNovo={() => void consulta.refetch()}
        tentando={consulta.isFetching}
      />
    )
  }
  if (naoEncontrada || !universidade) {
    return <EstadoErro titulo="Universidade não encontrada" descricao="Ela pode ter sido removida." />
  }

  const estado = ESTADOS_BR[universidade.uf]
  const favorita = favoritos.ehFavorita(universidade.id)
  const subtitulo = [`${universidade.cidade}, ${estado}`, universidade.anoFundacao && `fundada em ${universidade.anoFundacao}`, universidade.sigla]
    .filter(Boolean)
    .join(' · ')
  const gestao = universidade.esfera
    ? `${ROTULO_TIPO_UNIVERSIDADE[universidade.tipo]} ${universidade.esfera}`
    : ROTULO_TIPO_UNIVERSIDADE[universidade.tipo]
  const maiorArea = Math.max(1, ...universidade.cursosPorArea.map((area) => area.totalCursos))
  const endereco = universidade.enderecoSede
  const rua = linhaEndereco(endereco)
  const buscaMapa = [universidade.nome, rua, `${endereco.cidade} - ${endereco.uf}`].filter(Boolean).join(', ')

  return (
    <>
      <Stack.Screen
        options={{
          title: universidade.sigla ?? '',
          headerRight: () => (
            <BotaoFavorito ativo={favorita} nomeItem={universidade.nome} onAlternar={() => favoritos.alternarFavorita(universidade.id)} />
          ),
        }}
      />
      <Tela
        semPadding
        rodape={
          <>
            <Link href={{ pathname: ROTAS.cursos, params: { universidade: universidade.id } }} asChild>
              <Botao>{`Ver os ${formatarInteiro(universidade.totalCursos)} cursos`}</Botao>
            </Link>
            <BotaoFavorito
              comTexto
              ativo={favorita}
              nomeItem={universidade.nome}
              onAlternar={() => favoritos.alternarFavorita(universidade.id)}
            />
          </>
        }
      >
        <Imagem src={universidade.capaUrl} descricao={`Foto do campus da ${universidade.nome}`} rotuloPlaceholder="foto do campus" style={estilos.capa} />

        <View style={estilos.cabecalho}>
          <Texto variante="pequeno" cor="secundario">
            Universidades / {estado} / {universidade.sigla ?? universidade.nome}
          </Texto>
          <View style={estilos.identificacao}>
            <Imagem src={universidade.logoUrl} descricao="Logo" rotuloPlaceholder="logo" style={estilos.logo} />
            <View style={estilos.flex}>
              <Texto variante="tituloTela" accessibilityRole="header">
                {universidade.nome}
              </Texto>
              <Texto variante="pequeno" cor="secundario">
                {subtitulo}
              </Texto>
            </View>
          </View>
          <View style={estilos.tags}>
            <Tag variante="destaque">{gestao}</Tag>
            {universidade.notaMec !== null ? <Tag variante="assinante">{`Nota MEC ${universidade.notaMec}`}</Tag> : null}
            {universidade.modalidades
              .filter((modalidade) => modalidade.disponivel)
              .map((modalidade) => (
                <Tag key={modalidade.modalidade} variante="destaque">
                  {ROTULO_MODALIDADE_DETALHE[modalidade.modalidade]}
                </Tag>
              ))}
            {universidade.gratuita ? <Tag variante="destaque">Gratuita</Tag> : null}
          </View>
          {favoritos.erro ? <AvisoErro mensagem={`Não foi possível atualizar seus favoritos. ${favoritos.erro}`} /> : null}
        </View>

        <View style={estilos.conteudo}>
          <View style={estilos.indicadores}>
            <Card style={estilos.flex}>
              <Texto variante="rotulo" cor="secundario">
                Cursos de graduação
              </Texto>
              <Texto variante="numero">{formatarInteiro(universidade.totalCursos)}</Texto>
            </Card>
            <Card style={estilos.flex}>
              <Texto variante="rotulo" cor="secundario">
                Vagas por ano
              </Texto>
              <Texto variante="numero">{universidade.vagasPorAno !== null ? formatarInteiro(universidade.vagasPorAno) : '—'}</Texto>
            </Card>
          </View>

          <PainelPrazo prazo={universidade.proximoPrazo} />

          <Secao titulo="Sobre a universidade">
            {universidade.sobre.length > 0 ? (
              universidade.sobre.map((paragrafo) => (
                <Texto key={paragrafo} cor="secundario">
                  {paragrafo}
                </Texto>
              ))
            ) : (
              <Texto cor="secundario">Ainda não temos uma descrição desta universidade.</Texto>
            )}
          </Secao>

          <Secao titulo="Modalidades ofertadas">
            {universidade.modalidades.map((modalidade) => (
              <Card key={modalidade.modalidade} style={[estilos.modalidade, !modalidade.disponivel && estilos.inativo]}>
                <View style={[estilos.check, !modalidade.disponivel && estilos.checkInativo]}>
                  {modalidade.disponivel ? <Check size={12} color={cores.verde} strokeWidth={3} /> : <Minus size={12} color={cores.cinza} />}
                </View>
                <View style={estilos.flex}>
                  <Texto variante="corpoForte">
                    {ROTULO_MODALIDADE_DETALHE[modalidade.modalidade]} · {modalidade.totalCursos} cursos
                  </Texto>
                  {modalidade.descricao ? (
                    <Texto variante="pequeno" cor="secundario">
                      {modalidade.descricao}
                    </Texto>
                  ) : null}
                </View>
              </Card>
            ))}
          </Secao>

          {universidade.cursosPorArea.length > 0 ? (
            <Secao titulo="Cursos por área">
              <Card>
                {universidade.cursosPorArea.map((area, indice) => (
                  <View key={area.area} style={estilos.area}>
                    <View style={estilos.linhaEntre}>
                      <Texto variante="pequenoForte">{area.area}</Texto>
                      <Texto variante="pequeno" cor="secundario">
                        {area.totalCursos} cursos
                      </Texto>
                    </View>
                    <BarraProgresso progresso={area.totalCursos / maiorArea} cor={indice === 0 ? cores.verde : cores.azulPrimario} />
                  </View>
                ))}
              </Card>
            </Secao>
          ) : null}

          <Secao titulo="Formas de ingresso aceitas">
            <Card>
              {universidade.formasIngresso.length === 0 ? (
                <Texto variante="pequeno" cor="secundario">
                  As formas de ingresso ainda não foram informadas.
                </Texto>
              ) : (
                universidade.formasIngresso.map((forma) => (
                  <View key={forma.nome} style={[estilos.linha, !forma.aceita && estilos.inativo]}>
                    <View style={[estilos.check, !forma.aceita && estilos.checkInativo]}>
                      {forma.aceita ? <Check size={12} color={cores.verde} strokeWidth={3} /> : <Minus size={12} color={cores.cinza} />}
                    </View>
                    <Texto accessibilityLabel={forma.aceita ? forma.nome : `${forma.nome} (não aceita)`}>{forma.nome}</Texto>
                  </View>
                ))
              )}
              {universidade.notaFormasIngresso ? (
                <Texto variante="pequeno" cor="secundario">
                  {universidade.notaFormasIngresso}
                </Texto>
              ) : null}
            </Card>
          </Secao>

          <Card>
            <Texto variante="corpoForte">Onde fica</Texto>
            <Texto variante="pequeno" cor="secundario">
              {rua ? `${rua}\n` : ''}
              {endereco.cidade}, {endereco.uf}
              {endereco.cep ? ` · CEP ${endereco.cep.length === 8 ? `${endereco.cep.slice(0, 5)}-${endereco.cep.slice(5)}` : endereco.cep}` : ''}
            </Texto>
            <Pressable
              accessibilityRole="link"
              onPress={() => void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(buscaMapa)}`)}
            >
              <Texto variante="pequenoForte" cor="destaque">
                Abrir no mapa ›
              </Texto>
            </Pressable>
          </Card>
        </View>
      </Tela>
    </>
  )
}

const estilos = StyleSheet.create({
  capa: { width: '100%', height: 130 },
  cabecalho: { backgroundColor: cores.creme, padding: espacos.md, gap: espacos.sm },
  identificacao: { flexDirection: 'row', gap: espacos.md - 4, alignItems: 'center' },
  logo: { width: 52, height: 52, borderRadius: raios.md, borderWidth: 1, borderColor: cores.borda },
  flex: { flex: 1 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: espacos.xs + 2 },
  conteudo: { padding: espacos.md, gap: espacos.lg, paddingBottom: espacos.xl },
  indicadores: { flexDirection: 'row', gap: espacos.sm },
  modalidade: { flexDirection: 'row', gap: espacos.md - 4, alignItems: 'flex-start' },
  inativo: { opacity: 0.5 },
  check: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: cores.verdeSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkInativo: { backgroundColor: cores.placeholder },
  area: { gap: espacos.xs, paddingVertical: espacos.xs },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  linhaEntre: { flexDirection: 'row', justifyContent: 'space-between' },
  pontoAlerta: { width: 7, height: 7, borderRadius: 4, backgroundColor: cores.amarelo },
})
