import { router } from 'expo-router'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { Abas } from '@/components/ui/Abas/Abas'
import { CabecalhoTela } from '@/components/ui/CabecalhoTela/CabecalhoTela'
import { Tag } from '@/components/ui/Tag/Tag'
import { Texto } from '@/components/ui/Texto/Texto'
import { useAssinaturaAtual, usePlanos } from '@/features/assinatura'
import { espacos } from '@/theme/tokens'
import { type AbaSimulados, Abas_simulados, Selo_plano } from './conteudo'

type CabecalhoSimuladosProps = {
  abaAtiva: AbaSimulados
  titulo: string
  descricao: string
  children?: ReactNode
}

// Faixa do topo das 4 telas de simulados: selo do plano, título e as abas entre elas
export function CabecalhoSimulados({ abaAtiva, titulo, descricao, children }: CabecalhoSimuladosProps) {
  const { data: assinatura } = useAssinaturaAtual()
  const { data: planos } = usePlanos()
  const nomePlano = planos?.find((plano) => plano.id === assinatura?.plano)?.nome
  const selo = nomePlano ? `Plano ${nomePlano}` : Selo_plano

  function trocar(aba: AbaSimulados) {
    if (aba === abaAtiva) return
    const destino = Abas_simulados.find((item) => item.id === aba)
    // Troca a tela no lugar (sem empilhar): as abas funcionam como seções da mesma área
    if (destino) router.replace(destino.rota)
  }

  return (
    <CabecalhoTela
      sobretitulo={
        <View style={estilos.contexto}>
          <Tag variante="assinante">{selo.toUpperCase()}</Tag>
          <Texto variante="pequeno" cor="secundario">
            {descricao}
          </Texto>
        </View>
      }
      titulo={titulo}
    >
      <Abas
        abas={Abas_simulados.map((aba) => ({
          valor: aba.id,
          rotulo: aba.rotulo,
        }))}
        ativa={abaAtiva}
        onTrocar={trocar}
      />
      {children}
    </CabecalhoTela>
  )
}

const estilos = StyleSheet.create({
  contexto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.sm,
    flexWrap: 'wrap',
  },
})
