// Tokens de estilo do SAUF.BR: mesmos valores do styles/_variables.scss do web.
// Ajustar aqui, nunca repetir valores soltos dentro de um StyleSheet.

export const cores = {
  azulPrimario: '#204B57',
  azulSecundario: '#395E66',
  amarelo: '#E2B93B',
  amareloSuave: '#F8EFCB',
  amareloEscuro: '#8A6A0F',
  verde: '#1F5E4B',
  verdeFundo: '#143B30',
  verdeSuave: '#E3EEE8',
  verdeMedio: '#8FAFA2',
  creme: '#F5F1E8',
  cinza: '#A6A6A6',
  erro: '#C0392B',
  erroSuave: '#FDECEA',

  superficie: '#FFFFFF',
  fundo: '#FAF8F3',
  texto: '#1E2B2E',
  textoSecundario: '#6F7A77',
  borda: '#E6E1D6',
  placeholder: '#ECEAE4',
  placeholderListra: '#E2DFD8',
  sobreEscuro: '#FFFFFF',
  sobreEscuroSuave: 'rgba(255, 255, 255, 0.72)',

  // Calendário
  eventoInscricao: '#1F5E4B',
  eventoInscricaoFundo: '#E3EEE8',
  eventoProva: '#204B57',
  eventoProvaFundo: '#E4EBEC',
  eventoResultado: '#E2B93B',
  eventoResultadoFundo: '#FBF0D2',
  eventoFeira: '#8FAFA2',
  eventoFeiraFundo: '#EEF3F0',
  eventoOutro: '#6F7A77',
  eventoOutroFundo: '#ECEAE4',

  // Simulados
  acertoBorda: '#BBF7D0',
  acertoFundo: '#F0FDF4',
  erroBorda: '#FCA5A5',
  erroFundo: '#FEF2F2',
} as const

// Escala dos gráficos e barras: do mais claro ao mais forte (verde da marca)
export const escalaVerde = ['#DCE7E1', '#BCD3C7', '#A3C4B3', '#7FA992', '#1F5E4B'] as const

export const espacos = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 40,
  xxl: 56,
} as const

export const raios = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 20,
  total: 999,
} as const

// Nomes das fontes carregadas no _layout raiz (@expo-google-fonts)
export const fontes = {
  sans: 'PlusJakartaSans_400Regular',
  sansMedia: 'PlusJakartaSans_500Medium',
  sansSemi: 'PlusJakartaSans_600SemiBold',
  sansNegrito: 'PlusJakartaSans_700Bold',
  serif: 'InstrumentSerif_400Regular',
  serifItalico: 'InstrumentSerif_400Regular_Italic',
} as const

export const tamanhos = {
  legenda: 11,
  pequeno: 13,
  corpo: 15,
  destaque: 17,
  titulo: 22,
  tituloGrande: 30,
  numero: 26,
} as const
