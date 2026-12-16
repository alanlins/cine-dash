# cine-dash

Dashboard de filmes e séries (TMDB): Vite + React 19 + TypeScript + Tailwind v4 + Recharts + React Router. Detalhes de produto: [README.md](README.md).

## Ambiente

- **Runtime**: Node 18+ (testado com 24 e 26) + npm (`package-lock.json`).
- **Variáveis**: `cp .env.example .env` e preencher `VITE_TMDB_API_KEY` (chave gratuita do TMDB; o `.env` real não vem no clone).
- **Comandos**: `npm ci` → `npm run dev` (porta 5174 no `.claude/launch.json` da raiz) · `npm run build` · `npm run lint` (oxlint) ·
  `npm run test:run` (Vitest).
- **Produção**: DigitalOcean App Platform (site estático) em https://cine-dash-app-5ap2w.ondigitalocean.app/, a partir da `main`
  (a chave `VITE_TMDB_API_KEY` fica nas variáveis de build do app na DO). O build gera `dist/404.html` para os links
  diretos (`/top-rated`, `/details/...`) não caírem no 404 da DO. O script `npm run deploy` (gh-pages) é legado.

## Arquitetura (resumo)

- `src/lib/api.ts`: TMDB com idioma e `AbortSignal`; cache de gêneros por tipo+idioma; "Top Rated" pede `vote_count.gte=200`.
- `src/hooks/useQuery.ts`: `useQuery`/`usePagedQuery` abortam a requisição anterior quando a chave muda (sem resposta velha
  sobrescrevendo a nova) e fazem o "carregar mais".
- `src/i18n/`: pt-BR/en-US; a escolha fica em `localStorage` (`cinedash.lang`), na primeira visita segue o navegador.
- Não recriar um reset global `* { margin: 0; padding: 0 }` no CSS: fora das camadas do Tailwind v4, ele anula todos os `p-*`/`m-*`.
- Testes no Node 25+: o `localStorage` nativo do Node encobre o do jsdom; `src/test/setup.ts` instala um em memória.

## Regras

- Sem caminhos absolutos de máquina em arquivos versionados; regras comuns em `$PROJECTS_ROOT/CLAUDE.md`.
- Segredos e `.env` **não vêm no `git clone`** — ver `workspace/docs/segredos-e-arquivos-fora-do-git.md`.
- Commit/push só quando o usuário pedir.
