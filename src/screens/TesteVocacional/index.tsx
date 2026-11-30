import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { Botao } from '@/components/ui/Botao/Botao'
import { CabecalhoTela } from '@/components/ui/CabecalhoTela/CabecalhoTela'
import { Card } from '@/components/ui/Card/Card'
import { Secao } from '@/components/ui/Secao/Secao'
import { Tag } from '@/components/ui/Tag/Tag'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import { temProgressoSalvo, useProgressoTeste, useResultadoTeste } from '@/features/testeVocacional'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, raios } from '@/theme/tokens'
import { ITENS_ANTES_DE_COMECAR, PASSOS_COMO_FUNCIONA } from './conteudo'

export function TesteVocacional() {
  const { data: progresso } = useProgressoTeste()
  const { data: resultado } = useResultadoTeste()
  const continuar = temProgressoSalvo(progresso)

  return (
    <Tela
      semPadding
      rodape={
        <Botao onPress={() => router.push(resultado ? ROTAS.testeVocacionalResultado : ROTAS.testeVocacionalPerguntas)}>
          {resultado ? 'Ver meu resultado' : continuar ? 'Continuar de onde parei' : 'Vamos lá →'}
        </Botao>
      }
    >
      <CabecalhoTela
        sobretitulo={
          <View style={estilos.selo}>
            <Tag variante="destaque">GRATUITO</Tag>
            <Texto variante="pequeno" cor="secundario">
              Sem prova, sem nota, sem julgamento
            </Texto>
          </View>
        }
        titulo={
          <Texto variante="tituloTela">
            Descubra as áreas que combinam com{' '}
            <Texto variante="tituloTela" cor="destaque" italico>
              você
            </Texto>
          </Texto>
        }
        descricao="São 20 perguntas sobre o que você gosta de fazer, como estuda e o que espera do futuro profissional. No fim, mostramos suas áreas de maior afinidade e os cursos que combinam com o seu perfil."
      >
        <View style={estilos.aviso}>
          <View style={estilos.ponto} />
          <Texto variante="pequeno" cor="secundario" style={estilos.flex}>
            Você pode pausar e voltar depois. Suas respostas ficam salvas.
          </Texto>
        </View>
      </CabecalhoTela>

      <View style={estilos.conteudo}>
        <Secao titulo="Antes de começar">
          <Card semPadding>
            {ITENS_ANTES_DE_COMECAR.map((item, indice) => {
              const Icone = typeof item.indicador === 'string' ? null : item.indicador
              return (
                <View key={item.id} style={[estilos.item, indice > 0 && estilos.itemBorda]}>
                  <View style={estilos.indicador}>
                    {Icone ? (
                      <Icone size={16} color={cores.verde} />
                    ) : (
                      <Texto variante="corpoForte">{item.indicador as string}</Texto>
                    )}
                  </View>
                  <View style={estilos.flex}>
                    <Texto variante="corpoForte">{item.titulo}</Texto>
                    <Texto variante="pequeno" cor="secundario">
                      {item.descricao}
                    </Texto>
                  </View>
                </View>
              )
            })}
          </Card>
        </Secao>

        <Secao titulo="Como funciona">
          <View style={estilos.passos}>
            {PASSOS_COMO_FUNCIONA.map((passo) => (
              <Card key={passo.numero} style={estilos.passo}>
                <Texto variante="pequenoForte" cor="amareloEscuro">
                  {passo.numero}
                </Texto>
                <Texto variante="subtitulo">{passo.titulo}</Texto>
                <Texto variante="pequeno" cor="secundario">
                  {passo.descricao}
                </Texto>
              </Card>
            ))}
          </View>
        </Secao>

        <Card fundo="creme" style={estilos.passo}>
          <Texto variante="subtitulo">O teste não decide por você</Texto>
          <Texto variante="pequeno" cor="secundario">
            É um ponto de partida para explorar cursos que você talvez não conhecesse. A escolha final é sua, e vale
            conversar com professores e profissionais da área.
          </Texto>
        </Card>
      </View>
    </Tela>
  )
}

const estilos = StyleSheet.create({
  selo: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm, flexWrap: 'wrap' },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  ponto: { width: 6, height: 6, borderRadius: 3, backgroundColor: cores.verdeMedio },
  flex: { flex: 1 },
  conteudo: { padding: espacos.md, gap: espacos.lg },
  item: { flexDirection: 'row', alignItems: 'center', gap: espacos.md, padding: espacos.md },
  itemBorda: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: cores.borda },
  indicador: {
    width: 40,
    height: 40,
    borderRadius: raios.md,
    backgroundColor: cores.creme,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passos: { gap: espacos.sm },
  passo: { gap: espacos.xs },
})
