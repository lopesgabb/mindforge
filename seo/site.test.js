import { describe, it, expect } from 'vitest';
import { PAGES, headTags, llmsTxt, exercisesJsonLd, exercisesHTML, sitemapXml, robotsTxt, allExercises, esc } from './site.js';

describe('site público', () => {
    it('toda página tem título e descrição curtos o bastante para busca', () => {
        for (const p of PAGES) {
            expect(p.title.length).toBeLessThanOrEqual(60);
            expect(p.description.length).toBeGreaterThan(50);
            expect(p.description.length).toBeLessThanOrEqual(200);
        }
    });

    it('sem domínio não gera canonical nem og:url; com domínio, gera', () => {
        expect(headTags('/sobre/', '')).not.toContain('canonical');
        const tags = headTags('/sobre/', 'https://exemplo.com');
        expect(tags).toContain('<link rel="canonical" href="https://exemplo.com/sobre/">');
        expect(tags).toContain('og:url');
    });

    it('lista e llms.txt citam todos os exercícios', () => {
        const all = allExercises();
        const html = exercisesHTML();
        const llms = llmsTxt('');
        for (const e of all) {
            expect(html).toContain(`id="${e.id}"`);
            expect(llms).toContain(e.name);
        }
        expect(JSON.parse(exercisesJsonLd('').replace(/^<script[^>]*>|<\/script>$/g, '')).numberOfItems).toBe(all.length);
    });

    it('dados estruturados não podem fechar a tag script', () => {
        expect(exercisesJsonLd('https://exemplo.com')).not.toMatch(/<\/script>.*<\/script>/s);
        expect(esc('<a href="x">&')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;');
    });

    it('sitemap e robots usam o domínio só quando ele existe', () => {
        expect(robotsTxt('')).not.toContain('Sitemap');
        expect(robotsTxt('https://exemplo.com')).toContain('Sitemap: https://exemplo.com/sitemap.xml');
        expect(sitemapXml('https://exemplo.com')).toContain('<loc>https://exemplo.com/exercicios/</loc>');
    });
});
