# Nous (repositório: mindforge)

App web instalável (PWA) de treino mental. Roda inteiro no aparelho: os dados ficam no IndexedDB do navegador, sem servidor nem conta.

## Rodar

```bash
npm install
npm run dev      # servidor local na porta 3050
npm test         # testes (Vitest)
npm run build    # gera dist/ para qualquer hospedagem estática
```

## Ícones

O app usa só um subconjunto das fontes Phosphor, gerado em `src/styles/`. Ao usar um ícone novo, rode:

```bash
pip install fonttools brotli   # uma vez
npm run icons
```

O teste `src/styles/icons.test.js` falha se algum ícone usado não estiver no subconjunto.

## Estrutura

- `src/exercises`, `src/musical`: exercícios cognitivos
- `src/physical`, `src/mindfulness`: HIIT, respiração, sono
- `src/core`: níveis/XP, desafio diário, enigmas, áudio
- `src/data/storage.js` e `src/data/idb-db.js`: banco local (IndexedDB, mesmo banco da versão com Dexie)
- `src/exercises/catalog.js`: nomes e descrições; o código de cada exercício só baixa quando ele vai ser jogado
- `src/training`: carga adaptativa (1 a 20) e parâmetros de cada exercício por carga
- `seo/site.js`, `sobre/`, `exercicios/`, `privacidade/`: páginas públicas, metatags, sitemap e llms.txt
- `src/ui`: páginas e modais

## Publicar

Qualquer hospedagem de arquivos estáticos serve (Cloudflare Pages, Netlify, Vercel, GitHub Pages).

```bash
npm ci
SITE_URL=https://seu-dominio npm run check   # testes + build em dist/
```

- `SITE_URL` é o endereço final, sem barra no fim. Com ele, o build gera `canonical`, `og:url`, imagem de compartilhamento e `sitemap.xml`. Sem ele, o site funciona, só sem esses itens.
- Pasta de saída: `dist/`. Comando de build: `npm run build`.
- `public/_headers` já traz os cabeçalhos de segurança e de cache para Netlify e Cloudflare Pages. Em outra hospedagem, configure os mesmos: CSP (a mesma do `index.html`, mais `frame-ancestors 'none'`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, cache de um ano em `/assets/*` e `no-cache` em `sw.js`, `registerSW.js`, `manifest.webmanifest` e `index.html`.
- Antes de ligar anúncios: a CSP bloqueia scripts e imagens de fora, e a página `privacidade/` diz que nada sai do aparelho. As duas precisam mudar junto com a entrada dos anúncios.
