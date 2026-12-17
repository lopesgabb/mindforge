/**
 * Dados do site público (páginas estáticas, metatags, sitemap, robots, llms.txt).
 * Nome e domínio ficam aqui num lugar só. O domínio vem de SITE_URL no build
 * (ex.: SITE_URL=https://exemplo.com npm run build); sem ele, nada que exija
 * endereço absoluto (canonical, og:url, sitemap) é gerado.
 */
import { CATALOG } from '../src/exercises/catalog.js';

export const SITE = {
    name: 'Nous',
    tagline: 'o ginásio da mente',
    description: 'O Nous é um ginásio da mente: treinos diários de memória, atenção e raciocínio que ficam mais difíceis conforme você evolui. Grátis, funciona offline e seus dados ficam no seu aparelho.',
    lang: 'pt-BR'
};

export const AREAS = {
    memory: { name: 'Memória', desc: 'Guardar, segurar e devolver o que você viu.' },
    logic: { name: 'Lógica', desc: 'Achar a regra escondida e seguir o fio do raciocínio.' },
    problems: { name: 'Problemas', desc: 'Problemas de matemática e de lógica para resolver com calma, com a solução explicada.' },
    speed: { name: 'Velocidade', desc: 'Pensar rápido sem perder a precisão.' },
    attention: { name: 'Atenção', desc: 'Manter o foco e ignorar o que distrai.' },
    patterns: { name: 'Padrões', desc: 'Ver a forma por trás do que muda.' },
    advanced: { name: 'Avançado', desc: 'Tarefas exigentes, tiradas de pesquisas sobre cognição.' },
    musical: { name: 'Ritmo e som', desc: 'Memória auditiva e tempo: ouvir, guardar e repetir.' }
};

export const PAGES = [
    { path: '/', title: `${SITE.name}: ${SITE.tagline}`, description: SITE.description },
    { path: '/sobre/', title: `Como o ${SITE.name} funciona`, description: 'Carga adaptativa de 1 a 20, treino do dia, prova de entrada e o que as pesquisas dizem sobre treino cognitivo.' },
    { path: '/exercicios/', title: `Os ${countExercises()} exercícios do ${SITE.name}`, description: 'Memória, lógica, problemas, velocidade, atenção, padrões e ritmo: todos os exercícios do Nous, com o que cada um pede de você.' },
    { path: '/privacidade/', title: `Privacidade no ${SITE.name}`, description: 'O que o Nous guarda, onde guarda e como apagar. Sem conta e sem servidor: seus dados ficam no seu aparelho.' }
];

export const FAQ = [
    { q: 'O Nous é grátis?', a: 'Sim. Todos os exercícios estão liberados, sem assinatura.' },
    { q: 'Preciso criar conta?', a: 'Não. Você só informa como quer ser chamado. O progresso fica salvo no próprio aparelho, e o Perfil permite baixar uma cópia para guardar ou levar a outro aparelho.' },
    { q: 'Funciona sem internet?', a: 'Sim. Depois da primeira visita, o app abre e roda offline, e pode ser instalado na tela inicial do celular.' },
    { q: 'Quanto tempo leva por dia?', a: 'O treino do dia tem cinco exercícios e um enigma ou um problema, e costuma levar de 10 a 15 minutos.' },
    { q: 'Como o app decide a dificuldade?', a: 'Cada exercício tem uma carga de 1 a 20. Com nota 85 ou mais, a carga sobe; entre 60 e 84, se mantém; abaixo de 60, desce. A prova de entrada define a carga de partida.' },
    { q: 'Treinar a mente melhora a inteligência?', a: 'As pessoas melhoram nas tarefas que treinam. Se essa melhora passa para outras atividades do dia a dia ainda é debatido entre pesquisadores. O Nous não promete efeito sobre doenças nem substitui acompanhamento médico.' }
];

export function allExercises() {
    return Object.entries(CATALOG).flatMap(([area, list]) => list.map(e => ({ ...e, area })));
}

function countExercises() {
    return Object.values(CATALOG).reduce((n, list) => n + list.length, 0);
}

export const esc = (s) => String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const abs = (url, path) => (url ? url + path : '');

/** Metatags de cada página (título, descrição, canonical e Open Graph quando há domínio). */
export function headTags(path, url) {
    const page = PAGES.find(p => p.path === path) || PAGES[0];
    const tags = [
        `<meta name="description" content="${esc(page.description)}">`,
        `<meta property="og:type" content="website">`,
        `<meta property="og:site_name" content="${esc(SITE.name)}">`,
        `<meta property="og:locale" content="pt_BR">`,
        `<meta property="og:title" content="${esc(page.title)}">`,
        `<meta property="og:description" content="${esc(page.description)}">`,
        `<meta name="twitter:card" content="summary">`
    ];
    if (url) {
        tags.push(
            `<link rel="canonical" href="${esc(abs(url, path))}">`,
            `<meta property="og:url" content="${esc(abs(url, path))}">`,
            `<meta property="og:image" content="${esc(abs(url, '/pwa-512x512.png'))}">`,
            `<meta property="og:image:width" content="512">`,
            `<meta property="og:image:height" content="512">`,
            `<meta property="og:image:alt" content="Símbolo do ${esc(SITE.name)}">`
        );
    }
    return tags.join('\n    ');
}

const jsonld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

export function appJsonLd(url) {
    return jsonld({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: SITE.name,
        alternateName: `${SITE.name}: ${SITE.tagline}`,
        description: SITE.description,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Web, Android, iOS',
        inLanguage: SITE.lang,
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
        featureList: ['Treino diário com cinco exercícios e um enigma ou um problema', `${countExercises()} exercícios cognitivos`, 'Carga adaptativa de 1 a 20 por exercício', 'Funciona offline', 'Sem conta: dados no aparelho'],
        ...(url ? { url: url + '/' } : {})
    });
}

export function faqJsonLd() {
    return jsonld({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
    });
}

export function exercisesJsonLd(url) {
    return jsonld({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: `Exercícios do ${SITE.name}`,
        numberOfItems: countExercises(),
        itemListElement: allExercises().map((e, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: e.name,
            description: e.description,
            ...(url ? { url: `${url}/exercicios/#${e.id}` } : {})
        }))
    });
}

export function faqHTML() {
    return FAQ.map(f => `
            <details class="site-faq">
                <summary>${esc(f.q)}</summary>
                <p>${esc(f.a)}</p>
            </details>`).join('');
}

export function exercisesHTML() {
    return Object.entries(CATALOG).map(([area, list]) => `
        <section class="site-area" aria-labelledby="area-${area}">
            <h2 class="agora-section" id="area-${area}">${esc(AREAS[area]?.name || area)} <span class="agora-count">${list.length}</span></h2>
            <p class="site-area-desc">${esc(AREAS[area]?.desc || '')}</p>
            <ul class="site-list">
                ${list.map(e => `<li id="${esc(e.id)}"><h3>${esc(e.name)}</h3><p>${esc(e.description)}</p></li>`).join('\n                ')}
            </ul>
        </section>`).join('');
}

export function robotsTxt(url) {
    return `User-agent: *\nAllow: /\n${url ? `\nSitemap: ${url}/sitemap.xml\n` : ''}`;
}

export function sitemapXml(url) {
    const today = new Date().toISOString().slice(0, 10);
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(p => `  <url><loc>${esc(url + p.path)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`;
}

/** Resumo em texto para assistentes de IA (llmstxt.org). */
export function llmsTxt(url) {
    const link = (p) => (url ? url + p : p);
    return `# ${SITE.name}

> ${SITE.description}

O ${SITE.name} é um app web (PWA) em português para treinar memória, atenção, raciocínio e velocidade. Não precisa de conta; o progresso fica no aparelho da pessoa.

## Como funciona

- Treino do dia: cinco exercícios de áreas diferentes e um enigma ou um problema de matemática ou lógica, de 10 a 15 minutos.
- Carga adaptativa: cada exercício tem carga de 1 a 20. Nota 85 ou mais sobe a carga, 60 a 84 mantém, abaixo de 60 desce.
- Prova de entrada: três exercícios curtos definem a carga de partida de cada área.
- Hábitos de apoio: treino intervalado, respiração guiada e registro de sono.

## Páginas

- [Como o ${SITE.name} funciona](${link('/sobre/')}): carga, treino do dia, perguntas frequentes.
- [Exercícios](${link('/exercicios/')}): a lista completa, por área.
- [Privacidade](${link('/privacidade/')}): o que fica guardado e onde.

## Exercícios

${allExercises().map(e => `- ${e.name} (${AREAS[e.area]?.name || e.area}): ${e.description}`).join('\n')}

## Limites

O ${SITE.name} não trata nem previne doenças e não substitui acompanhamento médico. As pessoas melhoram nas tarefas que treinam; se a melhora passa para outras atividades ainda é debatido entre pesquisadores.
`;
}
