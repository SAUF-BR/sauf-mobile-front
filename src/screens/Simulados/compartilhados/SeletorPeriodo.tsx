import { Segmentado } from '@/components/ui/Segmentado/Segmentado'
import { Ordem_periodos, type Periodo, Periodos } from './conteudo'

const OPCOES = Ordem_periodos.map((periodo) => ({
  valor: periodo,
  rotulo: Periodos[periodo].rotulo,
}))

type SeletorPeriodoProps = {
  valor: Periodo
  onMudar: (periodo: Periodo) => void
}

export function SeletorPeriodo({ valor, onMudar }: SeletorPeriodoProps) {
  return <Segmentado opcoes={OPCOES} valor={valor} onTrocar={onMudar} />
}
