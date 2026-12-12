# Mentis (código: mindforge)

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
- `src/data/storage.js`: banco local (Dexie)
- `src/ui`: páginas e modais
