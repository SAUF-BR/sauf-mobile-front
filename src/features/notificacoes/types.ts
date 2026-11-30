import type { Href } from 'expo-router'

export type AcaoNotificacao = {
  rotulo: string
  para: Href
}

export interface Notificacao {
  id: string
  titulo: string
  descricao: string
  criadaEm: string
  lida: boolean
  acao?: AcaoNotificacao
}
