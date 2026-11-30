import { Link, Stack, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Abas } from '@/components/ui/Abas/Abas'
import { Botao } from '@/components/ui/Botao/Botao'
import { Carregando } from '@/components/ui/Carregando/Carregando'
import { EstadoErro } from '@/components/ui/EstadoErro/EstadoErro'
import { Imagem } from '@/components/ui/Imagem/Imagem'
import { Tag } from '@/components/ui/Tag/Tag'
import { Tela } from '@/components/ui/Tela/Tela'
import { Texto } from '@/components/ui/Texto/Texto'
import { ehCursoNaoEncontrado, ROTULO_MODALIDADE, useCurso } from '@/features/cursos'
import { FavoritarCurso } from '@/features/favoritos'
import { ROTAS } from '@/routes/paths'
import { cores, espacos, raios } from '@/theme/tokens'
import { CursosParecidos } from './abas/CursosParecidos'
import { MercadoSalarios } from './abas/MercadoSalarios'
import { VisaoGeral } from './abas/VisaoGeral'

type AbaCurso = 'visao-geral' | 'mercado' | 'parecidos'

const ABAS = [
  { valor: 'visao-geral', rotulo: 'Visão geral' },
  { valor: 'mercado', rotulo: 'Mercado e salários' },
  { valor: 'parecidos', rotulo: 'Cursos parecidos' },
] as const

export function CursoDetalhe() {
  const { cursoId } = useLocalSearchParams<{ cursoId: string }>()
  const [aba, setAba] = useState<AbaCurso>('visao-geral')
  const consulta = useCurso(cursoId)
  const curso = consulta.data
  const naoEncontrado = !cursoId || ehCursoNaoEncontrado(consulta.error)

  if (consulta.isPending && !naoEncontrado) return <Carregando mensagem="Carregando curso…" atraso />

  if (consulta.isError && !naoEncontrado) {
    return (
      <EstadoErro
        titulo="Não foi possível carregar o curso"
        descricao={consulta.error.message}
        onTentarDeNovo={() => void consulta.refetch()}
        tentando={consulta.isFetching}
      />
    )
  }

  if (naoEncontrado || !curso) {
    return (
      <EstadoErro
        titulo="Curso não encontrado"
        descricao="Não encontramos esse curso. Ele pode ter sido removido."
      />
    )
  }

  return (
    <>
      <Stack.Screen options={{ title: curso.nome }} />
      <Tela
        semPadding
        rodape={
          <>
            <Link href={ROTAS.formasDeIngresso} asChild>
              <Botao>Como ingressar neste curso</Botao>
            </Link>
            <FavoritarCurso curso={curso} comTexto />
          </>
        }
      >
        <View style={estilos.cabecalho}>
          <Texto variante="pequeno" cor="secundario">
            Cursos / {curso.area}
          </Texto>
          <View style={estilos.titulo}>
            <Imagem src={curso.imagemUrl} descricao={`Foto do curso de ${curso.nome}`} rotuloPlaceholder="foto" style={estilos.foto} />
            <Texto variante="tituloTela" accessibilityRole="header" style={estilos.nome}>
              {curso.nome}
            </Texto>
          </View>
          <Texto variante="pequeno" cor="secundario">
            {curso.area} · {curso.totalUniversidades} {curso.totalUniversidades === 1 ? 'universidade oferta' : 'universidades ofertam'}
          </Texto>
          <View style={estilos.tags}>
            {curso.modalidades.map((modalidade) => (
              <Tag key={modalidade} variante="destaque">
                {ROTULO_MODALIDADE[modalidade]}
              </Tag>
            ))}
          </View>
        </View>

        <View style={estilos.abas}>
          <Abas abas={ABAS} ativa={aba} onTrocar={setAba} />
        </View>

        <View style={estilos.conteudo}>
          {aba === 'visao-geral' ? <VisaoGeral curso={curso} /> : null}
          {aba === 'mercado' ? <MercadoSalarios curso={curso} /> : null}
          {aba === 'parecidos' ? <CursosParecidos key={curso.id} curso={curso} /> : null}
        </View>
      </Tela>
    </>
  )
}

const estilos = StyleSheet.create({
  cabecalho: { backgroundColor: cores.creme, padding: espacos.md, gap: espacos.sm },
  titulo: { flexDirection: 'row', alignItems: 'center', gap: espacos.md - 4 },
  foto: { width: 44, height: 44, borderRadius: raios.md },
  nome: { flex: 1 },
  tags: { flexDirection: 'row', gap: espacos.xs + 2 },
  abas: { backgroundColor: cores.superficie, borderBottomWidth: 1, borderBottomColor: cores.borda },
  conteudo: { padding: espacos.md, paddingBottom: espacos.xl },
})
