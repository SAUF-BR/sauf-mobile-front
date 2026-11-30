import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { Botao } from '@/components/ui/Botao/Botao'
import { Texto } from '@/components/ui/Texto/Texto'
import { NOME_AREA, type FocoEstudo } from '@/features/simulados'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, fontes } from '@/theme/tokens'
import { Painel } from '../../compartilhados/Painel'

export function OndeFocarCard({ focos }: { focos: FocoEstudo[] }) {
  const principal = focos.at(0)

  function criarSimulado() {
    // A configuração já abre com só a área do primeiro foco marcada
    router.push(
      principal
        ? {
            pathname: ROTAS.simuladosConfiguracao,
            params: { area: principal.area },
          }
        : ROTAS.simuladosConfiguracao,
    )
  }

  return (
    <Painel titulo="Onde focar agora">
      {focos.length === 0 ? (
        <Texto variante="pequeno" cor="secundario">
          Nenhum erro nos simulados do período. Continue praticando!
        </Texto>
      ) : (
        focos.map((foco) => (
          <View key={foco.ordem} style={estilos.item}>
            <View style={estilos.numero}>
              <Texto style={estilos.textoNumero}>{foco.ordem}</Texto>
            </View>
            <View style={estilos.textos}>
              <Texto variante="corpoForte">
                {NOME_AREA[foco.area]}
                {foco.habilidade ? ` · Habilidade ${foco.habilidade}` : ''}
              </Texto>
              <Texto variante="pequeno" cor="secundario">
                {foco.descricao}
              </Texto>
              <Texto variante="pequeno" cor="secundario">
                {foco.erros} {foco.erros === 1 ? 'erro' : 'erros'} em {foco.respondidas}{' '}
                {foco.respondidas === 1 ? 'questão respondida' : 'questões respondidas'}
              </Texto>
            </View>
          </View>
        ))
      )}

      <Botao onPress={criarSimulado}>{principal ? `Criar simulado de ${NOME_AREA[principal.area]}` : 'Criar simulado'}</Botao>
    </Painel>
  )
}

const estilos = StyleSheet.create({
  item: { flexDirection: 'row', gap: espacos.sm + 4 },
  numero: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.amareloSuave,
  },
  textoNumero: {
    fontFamily: fontes.sansSemi,
    fontSize: 12,
    color: cores.amareloEscuro,
  },
  textos: { flex: 1, gap: 2 },
})
