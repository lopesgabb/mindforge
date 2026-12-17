/**
 * Nous: treino do dia
 */
import * as Storage from '../../data/storage.js';
import * as Levels from '../../core/levels.js';
import * as Daily from '../../core/daily.js';
import { CATEGORIES } from '../categories.js';
import { levelToDifficulty, describeChange } from '../../training/load.js';
import { toRoman } from '../roman.js';
import { laurelScore, scoreZone } from '../laurel.js';
import { loadExercise } from '../../exercises/catalog.js';

function progressMarks(total, currentIndex) {
    return `
        <ol class="agora-steps" aria-label="Progresso do treino">
            ${Array.from({ length: total }, (_, i) => {
                const state = i < currentIndex ? 'done' : i === currentIndex ? 'current' : '';
                const label = i < currentIndex ? 'feito' : i === currentIndex ? 'agora' : 'a seguir';
                return `<li class="${state}" aria-label="${i + 1} de ${total}: ${label}">${toRoman(i + 1)}</li>`;
            }).join('')}
        </ol>
    `;
}

export async function renderDaily(container) {
    const state = await Daily.getTodayState();
    if (state.completed) { renderDailyCompleted(container, state); return; }
    const exercises = Daily.getTodayExercises();
    const difficulty = await Daily.getDailyDifficulty();
    const loads = await Promise.all(exercises.map(ex => Daily.isPuzzle(ex) ? null : Storage.getLoadLevel(ex.id)));
    const closing = exercises[exercises.length - 1];

    container.innerHTML = `
        <header class="agora-head">
            <div class="eyebrow">Treino de hoje</div>
            <h1 class="agora-h1">${exercises.length - 1} séries <em>e ${closing.id === 'daily-problem' ? 'um problema' : 'um enigma'}.</em></h1>
            <p class="agora-lead">Uma volta por memória, lógica, velocidade, atenção e uma tarefa avançada, cada uma na sua carga.</p>
        </header>
        <div id="daily-progress">${progressMarks(exercises.length, state.currentIndex)}</div>
        <div id="daily-exercise-container">
            ${renderDailyExerciseList(exercises, state.currentIndex, loads)}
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

export function renderDailyExerciseList(exercises, currentIndex, loads = []) {
    return `
        <ol class="agora-list">
            ${exercises.map((ex, i) => {
                const cat = CATEGORIES[ex.category] || { name: ex.category };
                const meta = Daily.isPuzzle(ex) ? ex.puzzleLabel.toUpperCase() : loads[i] ? `CARGA ${toRoman(loads[i])}` : cat.name.toUpperCase();
                return `
                    <li class="agora-row ${i < currentIndex ? 'done' : ''}">
                        <span class="num">${toRoman(i + 1)}</span>
                        <span class="name">${ex.name}</span>
                        <span class="meta">${meta}</span>
                    </li>
                `;
            }).join('')}
        </ol>
        <button class="btn btn-primary btn-block btn-lg" id="start-daily">
            ${currentIndex > 0 ? 'Continuar o treino' : 'Começar o treino'}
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
    const cat = CATEGORIES[exercise.category] || { name: exercise.category };
    const exContainer = container.querySelector('#daily-exercise-container') || container;
    const head = container.querySelector('.agora-head');
    if (head) head.hidden = true;

    const adaptive = !Daily.isPuzzle(exercise);
    if (adaptive) loadExercise(exercise.id); // adianta o download
    // O problema do dia usa a carga da pessoa nos problemas daquele tipo, mas não a altera.
    const level = adaptive ? await Storage.getLoadLevel(exercise.id)
        : exercise.loadFrom ? await Storage.getLoadLevel(exercise.loadFrom) : null;

    exContainer.innerHTML = `
        <section class="exercise-intro agora-intro">
            <div class="eyebrow">Série ${toRoman(state.currentIndex + 1)} de ${toRoman(exercises.length)} · ${adaptive ? cat.name : exercise.puzzleLabel}</div>
            <h2 class="agora-sheet-title">${exercise.name}</h2>
            <p class="agora-lead">${exercise.description}</p>
            ${adaptive ? `<div class="agora-load"><span class="eyebrow">Carga</span><span class="agora-load-value">${toRoman(level)}</span><span class="agora-load-of">de XX</span></div>` : ''}
            <button class="btn btn-primary btn-block btn-lg" id="start-exercise">${adaptive ? 'Começar a série' : exercise.id === 'daily-problem' ? 'Ver o problema' : 'Ver o enigma'}</button>
        </section>
    `;
    window.scrollTo(0, 0);

    container.querySelector('#start-exercise').addEventListener('click', async () => {
        exContainer.innerHTML = '<div id="exercise-play-area"></div>';
        const playArea = container.querySelector('#exercise-play-area');
        // Carga adaptativa: enigma e problema do dia não mudam carga; os exercícios usam o nível guardado de cada um.
        const exDifficulty = adaptive ? levelToDifficulty(level) : difficulty;

        const impl = exercise.init ? exercise : await loadExercise(exercise.id);
        if (!impl) return;
        impl.init(playArea, exDifficulty, async (result) => {
            state.results.push({ exerciseId: exercise.id, ...result });
            const xp = Levels.calculateXP(result.score, exDifficulty, true);
            await Storage.addXP(xp);
            await Storage.addScore(exercise.id, { score: result.score, difficulty: exDifficulty, level, time: result.time });
            await Storage.updateCategoryStats(exercise.category, result.score);
            await Storage.updateGeneralStats(result.time, result.correct, result.total);
            const change = adaptive ? await Storage.recordLoadResult(exercise.id, result.score) : null;
            const last = state.currentIndex + 1 >= exercises.length;

            exContainer.innerHTML = `
                <div class="results-container">
                    <div class="eyebrow">${exercise.name}</div>
                    ${laurelScore(result.score)}
                    ${adaptive ? `<div class="results-change">${scoreZone(result.score)}</div>` : ''}
                    ${change ? `<h2 class="results-title">${describeChange(change.before, change.after)}</h2>` : ''}
                    <div class="results-detail">${result.detail}</div>
                    <div class="results-xp">+${xp} XP</div>
                    <div class="results-actions">
                        <button class="btn btn-primary btn-block btn-lg" id="next-daily">${last ? 'Fechar o treino' : 'Próxima série'}</button>
                    </div>
                </div>
            `;
            window.scrollTo(0, 0);

            container.querySelector('#next-daily').addEventListener('click', async () => {
                state.currentIndex++;
                await Daily.saveProgress(state);
                const progress = container.querySelector('#daily-progress');
                if (progress) progress.innerHTML = progressMarks(exercises.length, state.currentIndex);
                launchDailyExercise(container, state, exercises, difficulty);
            });
        }, level ? { level } : {});
    });
}

export async function renderDailyCompleted(container, state) {
    const results = state.results || [];
    const avgScore = results.length ? Math.round(results.reduce((sum, r) => sum + r.score, 0) / results.length) : 0;
    const streak = await Storage.getStreak();
    const days = streak.current || 0;

    container.innerHTML = `
        <div class="results-container agora-done">
            <div class="eyebrow">Treino de hoje feito</div>
            ${laurelScore(avgScore)}
            <p class="agora-lead">Média das ${results.length} séries.</p>
            ${days > 0 ? `<h2 class="results-title">${toRoman(days)} ${days === 1 ? 'dia' : 'dias'} seguidos</h2>` : ''}
            <ol class="agora-list">
                ${results.map((r, i) => `
                    <li class="agora-row">
                        <span class="num">${toRoman(i + 1)}</span>
                        <span class="name">${escapeName(r.exerciseId)}</span>
                        <span class="meta">${Math.round(Number(r.score) || 0)}</span>
                    </li>
                `).join('')}
            </ol>
            <div class="results-actions">
                <button class="btn btn-primary btn-block" data-nav="#dashboard">Ver o progresso</button>
                <button class="btn btn-secondary btn-block" data-nav="#train">Treino livre</button>
            </div>
        </div>
    `;
}

function escapeName(exerciseId) {
    if (exerciseId === 'daily-riddle') return 'Enigma do dia';
    if (exerciseId === 'daily-problem') return 'Problema do dia';
    const ex = Daily.getTodayExercises().find(e => e.id === exerciseId);
    return ex ? ex.name : exerciseId;
}
