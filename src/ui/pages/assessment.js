/**
 * Mentis: prova de entrada (três exercícios que definem a carga de partida).
 */
import * as Storage from '../../data/storage.js';
import * as Levels from '../../core/levels.js';
import { ASSESSMENT, startLevelFor } from '../../core/assessment.js';
import { CATALOG, loadExercise } from '../../exercises/catalog.js';
import { toRoman } from '../roman.js';
import { escapeHTML } from '../modals.js';

export async function renderAssessment(container) {
    const results = [];
    ASSESSMENT.forEach(step => loadExercise(step.exerciseId)); // adianta os downloads

    container.innerHTML = `
        <header class="agora-head">
            <a class="agora-back" href="#home">← Início</a>
            <span class="eyebrow">Prova de entrada · cerca de 4 minutos</span>
            <h1 class="agora-h1">Antes do primeiro treino,<br><em>medimos a sua carga.</em></h1>
            <p class="agora-lead">Três exercícios curtos, um por área. O resultado define onde cada exercício começa, como o peso inicial numa academia. Depois a carga se ajusta sozinha a cada série.</p>
        </header>
        <div class="grega" aria-hidden="true"></div>
        <ol class="agora-index">
            ${ASSESSMENT.map((s, i) => `
                <li class="agora-index-row">
                    <span class="num">${toRoman(i + 1)}</span>
                    <span class="body"><span class="name">${s.label}</span><span class="desc">${escapeHTML(s.why)}</span></span>
                </li>`).join('')}
        </ol>
        <div class="agora-actions">
            <button type="button" class="btn btn-primary btn-lg" id="assess-start">Começar a prova</button>
            <a class="btn btn-secondary btn-lg" href="#home" id="assess-skip">Agora não</a>
        </div>
    `;
    container.querySelector('#assess-start').addEventListener('click', () => runStep(container, 0, results));
}

async function runStep(container, i, results) {
    if (i >= ASSESSMENT.length) return finish(container, results);
    const step = ASSESSMENT[i];
    const meta = Object.values(CATALOG).flat().find(e => e.id === step.exerciseId);
    container.innerHTML = `
        <section class="exercise-intro agora-intro">
            <div class="eyebrow">Prova ${toRoman(i + 1)} de ${toRoman(ASSESSMENT.length)} · ${step.label}</div>
            <h2 class="agora-sheet-title">${escapeHTML(meta.name)}</h2>
            <p class="agora-lead">${escapeHTML(meta.description)}</p>
            <button type="button" class="btn btn-primary btn-block btn-lg" id="assess-go">Começar</button>
        </section>
        <div id="assess-play"></div>
    `;
    window.scrollTo(0, 0);
    container.querySelector('#assess-go').addEventListener('click', async () => {
        container.querySelector('.agora-intro').remove();
        const play = container.querySelector('#assess-play');
        const ex = await loadExercise(step.exerciseId);
        if (!ex || !container.isConnected) return;
        ex.init(play, 2, async (result) => {
            results.push({ ...step, score: result.score });
            await Storage.addScore(step.exerciseId, { score: result.score, difficulty: 2, level: step.level, time: result.time });
            await Storage.addXP(Levels.calculateXP(result.score, 2, false));
            runStep(container, i + 1, results);
        }, { level: step.level });
    });
}

async function finish(container, results) {
    for (const r of results) {
        const ids = r.cats.flatMap(cat => (CATALOG[cat] || []).map(e => e.id));
        await Storage.seedLoads(ids, startLevelFor(r.score));
    }
    await Storage.updateSettings({ assessedAt: Storage.getToday() });
    container.innerHTML = `
        <header class="agora-head">
            <span class="eyebrow">Prova de entrada · concluída</span>
            <h1 class="agora-h1">Sua carga <em>de partida.</em></h1>
            <p class="agora-lead">Cada área começa aqui. A cada série, a carga sobe quando fica fácil e desce quando pesa demais.</p>
        </header>
        <div class="grega" aria-hidden="true"></div>
        <ul class="agora-loads">
            ${results.map(r => `
                <li>
                    <div class="agora-loads-top">
                        <span class="name">${r.label}</span>
                        <span class="value">${toRoman(startLevelFor(r.score))}</span>
                    </div>
                    <div class="agora-loads-meta">CARGA DE PARTIDA, DE XX · NOTA ${r.score}</div>
                </li>`).join('')}
        </ul>
        <div class="agora-actions">
            <a class="btn btn-primary btn-lg" href="#daily">Fazer o treino de hoje</a>
            <a class="btn btn-secondary btn-lg" href="#home">Início</a>
        </div>
    `;
    window.scrollTo(0, 0);
}
