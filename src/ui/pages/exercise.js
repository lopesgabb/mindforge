/**
 * MindForge - Exercise Host Page
 */
import * as Storage from '../../data/storage.js';
import * as Levels from '../../core/levels.js';
import { CATEGORIES, findExercise, normalizeDifficulty } from '../categories.js';
import { levelToDifficulty, describeChange } from '../../training/load.js';

export async function renderExercise(container, exerciseId, difficultyParam) {
    const exercise = findExercise(exerciseId);
    if (!exercise) { location.hash = '#train'; return; }
    // "auto" = carga adaptativa: usa e atualiza o nível guardado do exercício
    const adaptive = difficultyParam === 'auto';
    const level = adaptive ? await Storage.getLoadLevel(exerciseId) : null;
    const difficulty = adaptive ? levelToDifficulty(level) : normalizeDifficulty(difficultyParam);
    const cat = CATEGORIES[exercise.category] || { icon: '<i class="ph ph-file-text"></i>', name: exercise.category };

    container.innerHTML = `
        <div class="exercise-view">
            <div class="exercise-header">
                <div class="exercise-header-left">
                    <button class="exercise-back-btn" id="exercise-back">←</button>
                    <div>
                        <div class="exercise-title">${exercise.name}</div>
                        <div style="font-size: var(--fs-xs); color: var(--text-muted);">${cat.icon} ${cat.name} • ${adaptive ? `Nível ${level}` : '<i class="ph-fill ph-star"></i>'.repeat(difficulty)}</div>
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
    exercise.init(exContainer, difficulty, async (result) => {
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
    let emoji = '<i class="ph ph-confetti"></i>', title = 'Excelente!';
    if (result.score < 70) { emoji = '<i class="ph ph-thumbs-up"></i>'; title = 'Bom trabalho!'; }
    if (result.score < 40) { emoji = '<i class="ph ph-barbell"></i>'; title = 'Continue praticando!'; }

    container.innerHTML = `
        <div class="results-container">
            <div class="results-icon">${emoji}</div>
            <div class="results-title">${title}</div>
            <div class="results-score">${result.score}</div>
            <div class="results-detail">${result.detail}</div>
            ${result.time ? `<div class="results-detail"><i class="ph ph-timer"></i> ${result.time}s</div>` : ''}
            <div class="results-xp">+${xp} XP <i class="ph ph-lightning"></i></div>
            ${change ? `<div class="results-detail">${describeChange(change.before, change.after)}</div>` : ''}
            <div class="results-actions">
                <button class="btn btn-primary btn-block" id="replay-exercise">Jogar Novamente <i class="ph ph-arrows-clockwise"></i></button>
                <button class="btn btn-secondary btn-block" data-nav="#train/${exercise.category}">Outros Exercícios</button>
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
