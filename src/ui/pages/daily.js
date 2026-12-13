/**
 * MindForge - Daily Challenge Page
 */
import * as Storage from '../../data/storage.js';
import * as Levels from '../../core/levels.js';
import * as Daily from '../../core/daily.js';
import { CATEGORIES } from '../categories.js';
import { levelToDifficulty, describeChange } from '../../training/load.js';

export async function renderDaily(container) {
    const state = await Daily.getTodayState();
    if (state.completed) { renderDailyCompleted(container, state); return; }
    const exercises = Daily.getTodayExercises();
    const difficulty = await Daily.getDailyDifficulty();

    container.innerHTML = `
        <div class="daily-hero" style="animation: fadeInUp 0.4s ease;">
            <div class="daily-hero-icon"><i class="ph ph-calendar-blank"></i></div>
            <h2>Desafio Diário</h2>
            <p>Complete os 5 exercícios e o enigma do dia para manter sua sequência!</p>
        </div>
        <div class="daily-progress" id="daily-progress">
            ${exercises.map((_, i) => `
                ${i > 0 ? `<div class="daily-line ${i <= state.currentIndex ? 'completed' : ''}"></div>` : ''}
                <div class="daily-dot ${i < state.currentIndex ? 'completed' : i === state.currentIndex ? 'current' : ''}"></div>
            `).join('')}
        </div>
        <div id="daily-exercise-container" style="animation: fadeInUp 0.5s ease;">
            ${renderDailyExerciseList(exercises, state.currentIndex)}
        </div>
    `;

    const startBtn = container.querySelector('#start-daily');
    if (startBtn) {
        startBtn.addEventListener('click', async () => {
            state.started = true;
            await Daily.saveProgress(state);
            launchDailyExercise(container, state, exercises, difficulty);
        });
    }
}

export function renderDailyExerciseList(exercises, currentIndex) {
    return `
        <div class="exercise-list" style="margin: var(--sp-lg) 0;">
            ${exercises.map((ex, i) => {
                const cat = CATEGORIES[ex.category] || { name: ex.category, icon: '<i class="ph ph-file-text"></i>' };
                const status = i < currentIndex ? '<i class="ph ph-check-circle"></i>' : i === currentIndex ? '<i class="ph-fill ph-play-circle"></i>' : '<i class="ph ph-circle"></i>';
                return `
                    <div class="exercise-item" style="opacity: ${i <= currentIndex ? 1 : 0.5};">
                        <span class="exercise-item-icon">${status}</span>
                        <div class="exercise-item-info">
                            <div class="exercise-item-name">${ex.name}</div>
                            <div class="exercise-item-desc">${cat.name}</div>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
        <button class="btn btn-primary btn-block btn-lg" id="start-daily">
            ${currentIndex > 0 ? 'Continuar' : 'Iniciar Desafio'} <i class="ph-bold ph-arrow-right"></i>
        </button>
    `;
}

export async function launchDailyExercise(container, state, exercises, difficulty) {
    if (state.currentIndex >= exercises.length) {
        await Daily.completeDaily(state);
        renderDailyCompleted(container, state);
        return;
    }
    const exercise = exercises[state.currentIndex];
    const cat = CATEGORIES[exercise.category] || { icon: '<i class="ph ph-file-text"></i>', name: exercise.category };
    const exContainer = container.querySelector('#daily-exercise-container') || container;

    exContainer.innerHTML = `
        <div class="exercise-intro">
            <div class="exercise-intro-icon">${exercise.icon}</div>
            <h2>${exercise.name}</h2>
            <p>${exercise.description}</p>
            <div style="color: var(--text-muted); font-size: var(--fs-sm); margin-bottom: var(--sp-md);">
                ${cat.icon} ${cat.name} • Exercício ${state.currentIndex + 1} de ${exercises.length}
            </div>
            <button class="btn btn-primary btn-lg" id="start-exercise">Jogar <i class="ph-fill ph-play-circle"></i></button>
        </div>
    `;

    container.querySelector('#start-exercise').addEventListener('click', async () => {
        exContainer.innerHTML = '<div id="exercise-play-area"></div>';
        const playArea = container.querySelector('#exercise-play-area');

        // Carga adaptativa: o enigma não tem nível; os exercícios usam o nível guardado de cada um.
        const adaptive = exercise.id !== 'daily-riddle';
        const level = adaptive ? await Storage.getLoadLevel(exercise.id) : null;
        const exDifficulty = adaptive ? levelToDifficulty(level) : difficulty;

        exercise.init(playArea, exDifficulty, async (result) => {
            state.results.push({ exerciseId: exercise.id, ...result });
            const xp = Levels.calculateXP(result.score, exDifficulty, true);
            await Storage.addXP(xp);
            await Storage.addScore(exercise.id, { score: result.score, difficulty: exDifficulty, level, time: result.time });
            await Storage.updateCategoryStats(exercise.category, result.score);
            await Storage.updateGeneralStats(result.time, result.correct, result.total);
            const change = adaptive ? await Storage.recordLoadResult(exercise.id, result.score) : null;

            exContainer.innerHTML = `
                <div class="results-container">
                    <div class="results-icon">${result.score >= 70 ? '<i class="ph ph-confetti"></i>' : result.score >= 40 ? '<i class="ph ph-thumbs-up"></i>' : '<i class="ph ph-barbell"></i>'}</div>
                    <div class="results-title">${exercise.name}</div>
                    <div class="results-score">${result.score}</div>
                    <div class="results-detail">${result.detail}</div>
                    <div class="results-xp">+${xp} XP <i class="ph ph-lightning"></i></div>
                    ${change ? `<div class="results-detail">${describeChange(change.before, change.after)}</div>` : ''}
                    <button class="btn btn-primary btn-lg" id="next-daily">
                        ${state.currentIndex + 1 >= exercises.length ? 'Ver Resultado Final' : 'Próximo Exercício →'}
                    </button>
                </div>
            `;

            container.querySelector('#next-daily').addEventListener('click', async () => {
                state.currentIndex++;
                await Daily.saveProgress(state);
                const dots = container.querySelectorAll('.daily-dot');
                const lines = container.querySelectorAll('.daily-line');
                dots.forEach((dot, i) => {
                    dot.className = `daily-dot ${i < state.currentIndex ? 'completed' : i === state.currentIndex ? 'current' : ''}`;
                });
                lines.forEach((line, i) => {
                    line.className = `daily-line ${i + 1 <= state.currentIndex ? 'completed' : ''}`;
                });
                launchDailyExercise(container, state, exercises, difficulty);
            });
        }, adaptive ? { level } : {});
    });
}

export async function renderDailyCompleted(container, state) {
    const totalScore = state.results.reduce((sum, r) => sum + r.score, 0);
    const avgScore = Math.round(totalScore / state.results.length);
    const streak = await Storage.getStreak();

    container.innerHTML = `
        <div class="daily-completed" style="animation: fadeInUp 0.4s ease; text-align: center;">
            <div style="font-size: 4rem; margin-bottom: var(--sp-md);"><i class="ph ph-trophy"></i></div>
            <h2 style="font-family: var(--font-heading); font-size: var(--fs-2xl); font-weight: 700; margin-bottom: var(--sp-sm);">Desafio Completo!</h2>
            <div class="results-score">${totalScore}</div>
            <p style="color: var(--text-secondary); margin-bottom: var(--sp-lg);">Pontuação total • Média: ${avgScore}/100</p>
            ${streak.current > 0 ? `
                <div class="streak-banner" style="max-width: 300px; margin: 0 auto var(--sp-lg);">
                    <div class="streak-fire"><i class="ph ph-fire"></i></div>
                    <div>
                        <div class="streak-count">${streak.current} dia${streak.current !== 1 ? 's' : ''}</div>
                        <div class="streak-text">de sequência!</div>
                    </div>
                </div>
            ` : ''}
            <div class="results-actions" style="margin: 0 auto;">
                <button class="btn btn-primary btn-block" data-nav="#profile">Ver Progresso <i class="ph ph-chart-bar"></i></button>
                <button class="btn btn-secondary btn-block" data-nav="#train">Treino Livre <i class="ph ph-barbell"></i></button>
            </div>
        </div>
    `;
}
