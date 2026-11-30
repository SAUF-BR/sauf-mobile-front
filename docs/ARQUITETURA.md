# Arquitetura — SAUF.BR Mobile

Este documento explica como o app está organizado e por que algumas escolhas diferem do web.
A base é a mesma do `sauf-web-front`: features por domínio, React Query para dados da API,
nomes em português e os mesmos tokens de cor e tipografia.

## Camadas

```
app/ (rota) → screens/ (tela) → features/ (dados do domínio) → lib/api (HTTP)
                    ↓
              components/ (UI genérica) + theme/tokens
```

- **`src/app`**: só rotas. Cada arquivo exporta a tela de `src/screens` e, quando preciso, as
  opções do cabeçalho no `_layout.tsx` da pasta. Nenhuma regra de negócio mora aqui.
- **`src/screens/<Tela>`**: a tela e os componentes que só ela usa (`components/`) e textos e
  constantes (`conteudo.ts`). Telas grandes se dividem em subpastas (ex.: `Simulados/Revisao`).
- **`src/features/<dominio>`**: `api.ts` (chamadas HTTP), `hooks.ts` (queries e mutations do
  React Query, com as query keys), `types.ts` (contrato da API) e `utils.ts`. É a mesma
  separação do web; boa parte destes arquivos foi copiada de lá sem mudança.
- **`src/components/ui/<Nome>/<Nome>.tsx`**: componentes visuais sem conhecimento de domínio.
  O `StyleSheet` fica no fim do próprio arquivo e usa só valores de `theme/tokens.ts`.

## Navegação

```
Stack raiz
├── (tabs)            abas nativas: Início, Cursos, Univ., Simulados, Mais
│   └── simulados     Stack.Protected: com assinatura → painel; sem → paywall
├── (auth)            modal: login, cadastro, esqueci a senha
├── simulado/         configuração, questões e revisão (exige assinatura)
├── teste-vocacional/ introdução, perguntas e resultado
└── curso, universidade, planos, notificações, documento
```

- **Abas nativas** (`expo-router/native-tabs`): usam o componente do sistema (UITabBarController
  no iOS, BottomNavigationView no Android) em vez de uma barra desenhada em JS.
- **Login como modal**: o grupo `(auth)` abre por cima da tela atual. Ao entrar, o modal fecha
  (`useFecharJanela`) e o usuário volta para onde estava, o equivalente ao `?voltar=` do web.
- **Acesso aos simulados**: `ConferindoAcesso` consulta a assinatura e os layouts usam
  `Stack.Protected`. Quem não assina vê o paywall na aba e é redirecionado se abrir uma rota
  de simulado direto.
- **Estado na rota**: o que no web fica na URL (período, filtros, configuração para refazer)
  vai nos parâmetros da rota (`useLocalSearchParams` / `router.setParams`).

## Dados e sessão

- O `apiClient` (axios) converte todo erro para `ErroApi`, com uma mensagem pronta para a tela.
- A sessão é o mesmo cookie HttpOnly do web. No app, o networking nativo (NSURLSession /
  OkHttp) guarda e reenvia o cookie sozinho, então o JavaScript nunca lê nem salva o token e a
  API não precisou mudar.
- `EstadoConsulta` mostra carregando, erro com "Tentar de novo" ou o conteúdo de uma ou mais
  queries, igual ao componente do web.
- Notificações e teste vocacional ainda usam dados simulados (`simularRequisicao`), como no web.
  A troca pela API real acontece só no `api.ts` da feature.

## Diferenças em relação ao web

| Web | Mobile | Motivo |
|---|---|---|
| Modal/drawer próprio | `Janela` (Modal nativo `pageSheet`) | Gesto de fechar e teclado do sistema |
| Lista suspensa (`Seletor`) | `escolherOpcao` (ActionSheet no iOS, Alert no Android) | Padrão de cada plataforma |
| Recharts | react-native-gifted-charts | Recharts não roda em React Native |
| `react-markdown` | react-native-marked | Markdown nativo, com tabelas e imagens das questões |
| CSS Modules + Sass | `StyleSheet` + `theme/tokens.ts` | Mesmos valores do `_variables.scss` |
| Paginação com links | "Ver mais" e puxar para atualizar | Interação de toque |

## Fontes

Plus Jakarta Sans e Instrument Serif vêm de `@expo-google-fonts` e são carregadas com
`useFonts` no layout raiz (não pelo config plugin), para o app funcionar também no Expo Go.
O splash fica na tela até as fontes carregarem.

## O que ficou de fora

O mobile não replica o web inteiro. Ficaram de fora, por enquanto, as telas e ações sem API
pronta: preferências de notificação, exclusão de conta, alternância mensal/anual nos planos e
login com Google.
