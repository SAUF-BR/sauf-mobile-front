import type { Href } from 'expo-router'
import { CalendarDays, DoorOpen, Landmark, type LucideIcon } from 'lucide-react-native'
import { formatarInteiro } from '@/lib/utils'
import { ROTAS } from '@/routes/paths'

// Conteúdo editorial da Home (textos e atalhos). Dados da API ficam nos hooks das features

export type AtalhoDestaque = {
  id: string
  titulo: string
  descricao?: string
  para: Href
  variante: 'verde' | 'azul'
}

export type AtalhoSimples = { id: string; titulo: string; para: Href; icone: LucideIcon }

export const BUSCAS_POPULARES = ['Medicina', 'Direito', 'Engenharia de Software', 'Psicologia'] as const

export function montarAtalhosDestaque({ totalCursos }: { totalCursos?: number }): AtalhoDestaque[] {
  return [
    {
      id: 'cursos',
      titulo: 'Explorar cursos',
      descricao: totalCursos !== undefined ? `${formatarInteiro(totalCursos)} cursos` : undefined,
      para: ROTAS.cursos,
      variante: 'verde',
    },
    {
      id: 'teste-vocacional',
      titulo: 'Teste vocacional',
      descricao: '12 minutos',
      para: ROTAS.testeVocacional,
      variante: 'azul',
    },
  ]
}

export const ATALHOS_SIMPLES: AtalhoSimples[] = [
  { id: 'formas-de-ingresso', titulo: 'Formas de ingresso', para: ROTAS.formasDeIngresso, icone: DoorOpen },
  { id: 'universidades', titulo: 'Universidades', para: ROTAS.universidades, icone: Landmark },
  { id: 'calendario', titulo: 'Calendário', para: ROTAS.calendario, icone: CalendarDays },
]
