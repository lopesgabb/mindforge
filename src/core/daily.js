/**
 * Nous: treino do dia
 */
import * as Storage from '../data/storage.js';
import { CATALOG as Exercises } from '../exercises/catalog.js';

import { getTodayRiddle, normalizeText } from './riddles.js';
import { escapeHTML } from './utils.js';

/** Cinco séries por dia. Raciocínio alterna entre lógica e padrões visuais. */
export const categories = ['memory', 'logic', 'speed', 'attention', 'advanced'];
const SLOT_POOLS = { logic: ['logic', 'patterns'] };

/**
 * Exercícios de hoje (os mesmos para a data): cinco séries, uma de cada área,
 * e um item para pensar com calma, que é o enigma ou o problema do dia.
 */
export function getTodayExercises() {
    const today = Storage.getToday();
    const seed = hashDate(today);
    const exercises = [];

    categories.forEach((cat, i) => {
        const catExercises = (SLOT_POOLS[cat] || [cat]).flatMap(c => Exercises[c] || []);
        if (catExercises && catExercises.length > 0) {
            const idx = (seed + i * 7) % catExercises.length;
            exercises.push(catExercises[idx]);
        }
    });

    // O 6º item alterna, pela data, entre o enigma e um problema (de matemática ou de lógica).
    exercises.push(seed % 2 === 0 ? riddleItem() : problemItem(seed));

    return exercises;
}

/** Itens para pensar com calma: não têm carga própria e não mudam a carga de nada. */
export const isPuzzle = (exercise) => Boolean(exercise && exercise.puzzle);

function riddleItem() {
    const riddle = getTodayRiddle();
    return {
        id: 'daily-riddle',
        name: 'Enigma do dia',
        description: 'Uma pergunta para pensar devagar. A resposta óbvia costuma ser a errada.',
        category: 'logic',
        icon: '',
        puzzle: true,
        puzzleLabel: 'Enigma',
        init(container, difficulty, onComplete) {
            const startTime = Date.now();
            container.innerHTML = `
                <div class="exercise-area riddle">
                    <div class="eyebrow">Enigma de hoje</div>
                    <p class="riddle-question">${escapeHTML(riddle.question)}</p>
                    <form class="riddle-form" id="riddle-form">
                        <label class="sr-only" for="riddle-input">Sua resposta</label>
                        <input type="text" class="math-input" id="riddle-input" placeholder="Sua resposta" autocomplete="off" maxlength="80">
                        <button class="btn btn-primary btn-block" type="submit">Responder</button>
                    </form>
                    <div id="riddle-feedback" class="riddle-feedback hidden" role="status"></div>
                </div>
            `;

            const form = container.querySelector('#riddle-form');
            const inputEl = container.querySelector('#riddle-input');
            const feedbackEl = container.querySelector('#riddle-feedback');
            inputEl.focus();

            form.addEventListener('submit', (event) => {
                event.preventDefault();
                const userAns = normalizeText(inputEl.value);
                if (!userAns) return;
                form.querySelectorAll('input, button').forEach(el => { el.disabled = true; });

                const isCorrect = riddle.answers.some(ans => normalizeText(ans) === userAns);
                feedbackEl.classList.remove('hidden');
                feedbackEl.classList.add(isCorrect ? 'correct' : 'wrong');
                feedbackEl.innerHTML = `
                    <p class="riddle-verdict">${isCorrect ? 'Isso mesmo.' : 'Não foi dessa vez.'}</p>
                    ${isCorrect ? '' : `<p>A resposta era <strong>${escapeHTML(riddle.answers[0])}</strong>.</p>`}
                    <p>${escapeHTML(riddle.explanation)}</p>
                    <button class="btn btn-primary btn-block" type="button" id="riddle-next">Continuar</button>
                `;
                const next = feedbackEl.querySelector('#riddle-next');
                next.focus();
                next.addEventListener('click', () => onComplete({
                    score: isCorrect ? 100 : 0,
                    correct: isCorrect ? 1 : 0,
                    total: 1,
                    time: Math.round((Date.now() - startTime) / 1000),
                    detail: isCorrect ? 'Enigma resolvido' : 'Enigma não resolvido'
                }), { once: true });
            });
        }
    };
}

function problemItem(seed) {
    const kind = Math.floor(seed / 2) % 2 === 0 ? 'math' : 'logic';
    return {
        id: 'daily-problem',
        name: 'Problema do dia',
        description: kind === 'math'
            ? 'Um problema de matemática para resolver com calma. No fim, a solução passo a passo.'
            : 'Um problema de lógica para resolver com calma. No fim, a solução passo a passo.',
        category: 'problems',
        icon: '',
        puzzle: true,
        puzzleLabel: 'Problema',
        kind,
        // A dificuldade segue a carga da pessoa nos problemas desse tipo, sem alterá-la.
        loadFrom: kind === 'math' ? 'math-problems' : 'logic-problems',
        async init(container, difficulty, onComplete, opts = {}) {
            const { playDailyProblem } = await import('../exercises/problems.js');
            playDailyProblem(container, { kind, level: opts.level || 8, seed }, onComplete);
        }
    };
}

/**
 * Simple hash from date string for deterministic selection
 */
function hashDate(dateStr) {
    let hash = 0;
    for (let i = 0; i < dateStr.length; i++) {
        const char = dateStr.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
}

/**
 * Get daily challenge state for today
 */
export async function getTodayState() {
    const data = await Storage.getDailyData();
    if (!data) {
        return {
            started: false,
            completed: false,
            currentIndex: 0,
            results: [],
            totalScore: 0
        };
    }
    return data;
}

/**
 * Save progress during daily challenge
 */
export async function saveProgress(state) {
    await Storage.saveDailyData(state);
}

/**
 * Complete daily challenge
 */
export async function completeDaily(state) {
    state.completed = true;
    state.completedAt = new Date().toISOString();

    // Calculate total score
    state.totalScore = state.results.reduce((sum, r) => sum + r.score, 0);

    // Update streak
    await Storage.updateStreak();

    // Save
    await Storage.saveDailyData(state);

    return state;
}

/**
 * Check if today's challenge is already completed
 */
export async function isTodayCompleted() {
    const data = await Storage.getDailyData();
    return data && data.completed;
}

/**
 * Get difficulty for daily (based on user level)
 */
export async function getDailyDifficulty() {
    const profile = await Storage.getProfile();
    if (!profile) return 1;
    const level = profile.level || 0;
    if (level >= 7) return 3;
    if (level >= 3) return 2;
    return 1;
}
