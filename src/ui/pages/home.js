/**
 * Nous: Início ("prancha do pensador")
 * Busto de mármore com as cargas de cada área, o treino do dia e uma frase de um pensador antigo.
 */
import * as Storage from '../../data/storage.js';
import * as Levels from '../../core/levels.js';
import * as Daily from '../../core/daily.js';
import { CATALOG as Exercises } from '../../exercises/catalog.js';
import { DEFAULT_LEVEL } from '../../training/load.js';
import { escapeHTML } from '../modals.js';
import { DISCLAIMER } from '../categories.js';
import { toRoman } from '../roman.js';
import { quoteForDate } from '../quotes.js';

/** Áreas mostradas no busto e os pontos da cabeça a que cada uma se liga (coordenadas do desenho, 390×300). */
const AREAS = [
    { key: 'memory', label: 'Memória', cats: ['memory', 'advanced'], top: 18, dot: [276, 66] },
    { key: 'attention', label: 'Atenção', cats: ['attention', 'speed'], top: 88, dot: [314, 144] },
    { key: 'reasoning', label: 'Raciocínio', cats: ['logic', 'patterns', 'problems'], top: 158, dot: [211, 166] }
];

export function areaLoad(loads, cats) {
    const ids = cats.flatMap(cat => (Exercises[cat] || []).map(ex => ex.id));
    const levels = ids.map(id => loads[id]?.level).filter(Number.isFinite);
    if (levels.length === 0) return DEFAULT_LEVEL;
    return Math.round(levels.reduce((sum, l) => sum + l, 0) / levels.length);
}

function laurel(label) {
    return `
        <svg role="img" aria-label="${escapeHTML(label)}" width="70" height="30" viewBox="0 0 62 28" fill="none" stroke="currentColor" stroke-width="1.1">
            <path d="M12 25 C4 20 3 10 9 3"/><path d="M50 25 C58 20 59 10 53 3"/>
            <ellipse cx="5" cy="18" rx="3.5" ry="1.6" transform="rotate(-60 5 18)"/><ellipse cx="4" cy="11" rx="3.5" ry="1.6" transform="rotate(-95 4 11)"/>
            <ellipse cx="57" cy="18" rx="3.5" ry="1.6" transform="rotate(60 57 18)"/><ellipse cx="58" cy="11" rx="3.5" ry="1.6" transform="rotate(95 58 11)"/>
        </svg>`;
}

export async function renderHome(container) {
    const profile = await Storage.getProfile() || { name: 'Jogador', xp: 0 };
    const streak = await Storage.getStreak();
    const loads = await Storage.getLoads();
    const state = await Daily.getTodayState();
    const levelInfo = Levels.getLevelForXP(profile.xp);
    const exercises = Daily.getTodayExercises();
    const quote = quoteForDate(Storage.getToday());
    const done = state.completed ? exercises.length : (state.currentIndex || 0);

    const areas = AREAS.map(area => ({ ...area, level: areaLoad(loads, area.cats) }));
    const shown = exercises.slice(0, 3);
    const rest = exercises.length - shown.length;
    const streakLabel = `${streak.current} ${streak.current === 1 ? 'dia seguido' : 'dias seguidos'}`;

    const settings = await Storage.getSettings();
    const general = await Storage.getGeneralStats();
    const offerAssessment = !settings.assessedAt && (general.totalExercises || 0) < 5;

    const ctaLabel = state.completed ? 'Treino de hoje feito' : done > 0 ? 'Continuar o treino' : 'Entrar no treino';

    container.innerHTML = `
        <header class="agora-top">
            <span class="agora-brand">NOUS</span>
            ${streak.current > 0 ? `<span class="agora-streak" title="${streakLabel}">${laurel(streakLabel).replace('</svg>', `<text x="31" y="19" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="15" font-weight="600" fill="currentColor" stroke="none">${toRoman(streak.current)}</text></svg>`)}</span>` : ''}
        </header>

        <svg class="agora-plate" viewBox="0 0 390 300" role="img" aria-label="${escapeHTML(areas.map(a => `${a.label}: carga ${a.level}`).join(', '))}">
            <image href="${import.meta.env.BASE_URL}img/busto.webp" x="120" y="-12" width="260" height="312"/>
            <g fill="none" stroke="#1A1816" stroke-width="0.9">
                ${areas.map(a => `<path d="M16 ${a.top + 46} H${Math.min(a.dot[0] - 30, 236)} L${a.dot[0]} ${a.dot[1]}"/>`).join('')}
            </g>
            ${areas.map((a, i) => `
                <circle cx="${a.dot[0]}" cy="${a.dot[1]}" r="3" fill="#1A1816"/>
                <text x="16" y="${a.top + 10}" class="plate-label">${toRoman(i + 1)} · ${a.label.toUpperCase()}</text>
                <text x="16" y="${a.top + 38}" class="plate-value">carga ${toRoman(a.level)}</text>
            `).join('')}
        </svg>

        <span class="eyebrow eyebrow-ink">Ginásio da mente · ${escapeHTML(levelInfo.name)}</span>
        <h1 class="agora-title">Conhece-te<br><em>a ti mesmo.</em></h1>
        <div class="grega" aria-hidden="true"></div>

        <ol class="agora-list" aria-label="Treino de hoje">
            ${shown.map((ex, i) => {
                const level = loads[ex.id]?.level ?? DEFAULT_LEVEL;
                return `<li class="agora-row ${i < done ? 'done' : ''}">
                    <span class="num">${toRoman(i + 1)}</span>
                    <span class="name">${escapeHTML(ex.name)}</span>
                    <span class="meta">${ex.puzzle ? ex.puzzleLabel.toUpperCase() : `CARGA ${toRoman(level)}`}</span>
                </li>`;
            }).join('')}
            ${rest > 0 ? `<li class="agora-row">
                <span class="num">${toRoman(shown.length + 1)}</span>
                <span class="name"><em>e mais ${rest}, com ${exercises[exercises.length - 1].id === 'daily-problem' ? 'o problema' : 'o enigma'}</em></span>
                <span class="meta">${done}/${exercises.length}</span>
            </li>` : ''}
        </ol>

        ${offerAssessment ? `
        <a class="agora-callout" href="#assessment">
            <span class="eyebrow">Primeiro passo</span>
            <strong>Faça a prova de entrada</strong>
            <span>Três exercícios, cerca de 4 minutos, para cada área começar na carga certa para você.</span>
        </a>` : ''}

        <div class="agora-actions">
            <a class="btn btn-primary btn-lg" href="#daily">${ctaLabel}</a>
            <a class="btn btn-secondary btn-lg" href="#dashboard">Progresso</a>
        </div>

        <blockquote class="agora-quote">“${escapeHTML(quote.text)}”<cite>${escapeHTML(quote.author)}</cite></blockquote>

        <div class="disclaimer-text">${DISCLAIMER}</div>
    `;
}
