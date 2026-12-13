/**
 * Mentis — Exercise Host Page
 */
import * as Storage from '../../data/storage.js';
import * as Levels from '../../core/levels.js';
import { CATEGORIES, findExercise, normalizeDifficulty } from '../categories.js';
import { loadExercise } from '../../exercises/catalog.js';
import { levelToDifficulty, describeChange } from '../../training/load.js';
import { escapeHTML } from '../modals.js';
import { laurelScore, scoreZone } from '../laurel.js';
import { toRoman } from '../roman.js';

export async function renderExercise(container, exerciseId, difficultyParam) {
    const exercise = findExercise(exerciseId);
    if (!exercise) { location.hash = '#train'; return; }
    // "auto" = carga adaptativa: usa e atualiza o nível guardado do exercício
    const adaptive = difficultyParam === 'auto';
    const level = adaptive ? await Storage.getLoadLevel(exerciseId) : null;
    const difficulty = adaptive ? levelToDifficulty(level) : normalizeDifficulty(difficultyParam);
    const cat = CATEGORIES[exercise.category] || { name: exercise.category };

    container.innerHTML = `
        <div class="exercise-view">
            <div class="exercise-header">
                <div class="exercise-header-left">
                    <button class="exercise-back-btn" id="exercise-back" aria-label="Voltar">←</button>
                    <div>
                        <div class="eyebrow">${cat.name} · ${adaptive ? `Carga ${toRoman(level)}` : ['Leve', 'Médio', 'Pesado'][difficulty - 1]}</div>
                        <h1 class="exercise-title">${exercise.name}</h1>
                    </div>
                </div>
            </div>
            <div id="exercise-container"></div>
        </div>
    `;

    container.querySelector('#exercise-back').addEventListener('click', () => {
        location.hash = `#train/${exercise.category}`;
    });

    const exContainer = container.querySelector('#exercise-container');
    exContainer.innerHTML = '<p class="exercise-hint" role="status">Preparando…</p>';
    const impl = await loadExercise(exerciseId);
    if (!impl || !container.isConnected) return;
    exContainer.innerHTML = '';
    impl.init(exContainer, difficulty, async (result) => {
        const xp = Levels.calculateXP(result.score, difficulty, false);
        await Storage.addXP(xp);
        await Storage.addScore(exerciseId, { score: result.score, difficulty, level, time: result.time });
        await Storage.updateCategoryStats(exercise.category, result.score);
        await Storage.updateGeneralStats(result.time, result.correct, result.total);
        const change = adaptive ? await Storage.recordLoadResult(exerciseId, result.score) : null;
        showExerciseResults(exContainer, exercise, result, xp, adaptive ? 'auto' : difficulty, change);
    }, adaptive ? { level } : {});
}

export function showExerciseResults(container, exercise, result, xp, difficulty, change = null) {
    container.innerHTML = `
        <div class="results-container">
            <div class="eyebrow">${escapeHTML(exercise.name)}</div>
            ${laurelScore(result.score)}
            ${difficulty === 'auto' ? `<div class="results-change">${scoreZone(result.score)}</div>` : ''}
            ${change ? `<h2 class="results-title">${describeChange(change.before, change.after)}</h2>` : ''}
            <div class="results-detail">${result.detail}</div>
            ${result.time ? `<div class="results-detail">${result.time} s</div>` : ''}
            <div class="results-xp">+${xp} XP</div>
            <div class="results-actions">
                <button class="btn btn-primary btn-block" id="replay-exercise">Jogar de novo</button>
                <button class="btn btn-secondary btn-block" data-nav="#train/${exercise.category}">Outros exercícios</button>
                <button class="btn btn-ghost btn-block" data-nav="#home">Início</button>
            </div>
        </div>
    `;

    container.querySelector('#replay-exercise').addEventListener('click', () => {
        location.hash = `#exercise/${exercise.id}/${difficulty}`;
        const pageContainer = document.getElementById('page-container');
        window.scrollTo(0, 0);
        renderExercise(pageContainer, exercise.id, difficulty);
    });
}
