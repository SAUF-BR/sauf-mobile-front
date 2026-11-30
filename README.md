# SAUF.BR — Mobile

App mobile do **SAUF.BR**, a plataforma gratuita de orientação acadêmica. Tem o essencial do
web no celular: explorar cursos, universidades, formas de ingresso e o calendário sem login,
fazer o teste vocacional e treinar com os simulados do ENEM (recurso pago, por assinatura).

O mobile não tem todas as telas do web. Ele consome a mesma **API Java (Spring Boot)** e segue
os mesmos padrões de código do `sauf-web-front` (features por domínio, nomes em português,
React Query para dados vindos da API).

## Regras de acesso

- Navegação (cursos, universidades, formas de ingresso, calendário) é livre, sem login.
- **Favoritos**, **Minha conta** e o **Teste vocacional** pedem login.
- Os **Simulados** exigem assinatura ativa; sem ela, a aba mostra os planos.

## Stack

- [Expo](https://expo.dev) SDK 58 + React Native + TypeScript, com React Compiler
- [expo-router](https://docs.expo.dev/router/introduction) — rotas por arquivo, abas nativas e rotas tipadas
- [@tanstack/react-query](https://tanstack.com/query) — dados vindos da API
- [axios](https://axios-http.com) — cliente HTTP (sessão por cookie HttpOnly, como no web)
- [react-hook-form](https://react-hook-form.com) + [zod](https://zod.dev) — formulários e validação
- [lucide-react-native](https://lucide.dev) — ícones (os mesmos do web)
- [react-native-gifted-charts](https://gifted-charts.netlify.app) — gráficos dos simulados
- [react-native-marked](https://github.com/gmsgowtham/react-native-marked) — Markdown das questões e dos termos
- [expo-image](https://docs.expo.dev/versions/latest/sdk/image) — imagens com cache

## Pré-requisitos

- Node.js 20 ou superior
- O app **Expo Go** no celular, ou um emulador Android / simulador iOS
- A API Java rodando (local ou uma URL de ambiente)

## Como rodar

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Copie as variáveis de ambiente e ajuste a URL da API:
   ```bash
   cp .env.example .env
   ```
3. Suba o servidor do Expo e abra no celular pelo QR code (Expo Go) ou no emulador:
   ```bash
   npx expo start
   ```

## Variáveis de ambiente

| Variável | Descrição | Exemplo |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | URL base da API Java. Em produção: `https://api.saufbr.com.br/api/v1`. Para a API local no celular, `localhost` é o próprio celular: use o IP da máquina na rede | `http://192.168.0.10:8080/api/v1` |
| `EXPO_PUBLIC_MOCK_ASSINATURA` | `true` simula assinatura ativa (só em desenvolvimento) | `false` |

O `.env.production` (versionado) é usado nos builds de produção, e o `.env.local` (não versionado) tem prioridade sobre o `.env` e, em builds feitos na sua máquina, também sobre o `.env.production`.

## Scripts

| Comando | O que faz |
|---|---|
| `npx expo start` | Servidor de desenvolvimento |
| `npx tsc --noEmit` | Checagem de tipos |
| `npm run lint` | ESLint (config do Expo) |

## Estrutura

Resumo das pastas; o detalhe e as decisões estão em [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

```
src/
  app/          rotas (expo-router): arquivos finos que só apontam para a tela
  screens/      uma pasta por tela, com os componentes que só ela usa
  features/     um domínio por pasta: api.ts, hooks.ts (React Query), types.ts, utils.ts
  components/   ui/ (botão, card, chip, janela…) e layout/ (cabeçalho, verificação de acesso)
  hooks/        hooks genéricos
  lib/          cliente HTTP, erros da API e formatadores
  routes/       paths.ts, os caminhos de todas as rotas
  theme/        tokens.ts, cores, espaços e fontes (os mesmos do web)
```

## Commits

Mesmo padrão dos outros repositórios do SAUF: o código do card no começo, seguido da mensagem.
Exemplo: `TR-469 Tela de revisão do simulado`.
