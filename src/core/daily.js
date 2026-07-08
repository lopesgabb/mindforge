/**
 * MindForge - Daily Challenge System
 */
import * as Storage from '../data/storage.js';
import { Exercises } from '../exercises/index.js';

import { getTodayRiddle, normalizeText } from './riddles.js';

export const categories = ['memory', 'logic', 'speed', 'attention', 'advanced'];

/**
 * Get today's exercises (deterministic based on date)
 * Returns 5 exercises, one from each category + 1 enigma
 */
export function getTodayExercises() {
    const today = Storage.getToday();
    const seed = hashDate(today);
    const exercises = [];

    categories.forEach((cat, i) => {
        const catExercises = Exercises[cat];
        if (catExercises && catExercises.length > 0) {
            const idx = (seed + i * 7) % catExercises.length;
            exercises.push(catExercises[idx]);
        }
    });

    // Add daily riddle as the 6th element
    const riddle = getTodayRiddle();
    exercises.push({
        id: 'daily-riddle',
        name: 'Enigma Diário',
        description: 'Desafio extra de raciocínio lógico. Pense fora da caixa para decifrar.',
        category: 'logic',
        icon: '🔮',
        init(container, difficulty, onComplete) {
            const startTime = Date.now();
            container.innerHTML = `
                <div class="exercise-area" style="text-align: center; max-width: 500px; margin: 0 auto;">
                    <div style="font-size: 3rem; margin-bottom: var(--sp-md);">🔮</div>
                    <h3 style="font-size: var(--fs-lg); font-weight: 700; margin-bottom: var(--sp-md);">Enigma de Hoje</h3>
                    <p style="font-size: var(--fs-md); line-height: 1.6; margin-bottom: var(--sp-lg); color: var(--text-primary); font-style: italic;">
                        "${riddle.question}"
                    </p>
                    <div style="display: flex; flex-direction: column; gap: var(--sp-md); width: 100%;">
                        <input type="text" class="math-input" id="riddle-input" placeholder="Sua resposta..." style="width: 100%; text-align: center;" autocomplete="off" autofocus>
                        <button class="btn btn-primary btn-block" id="riddle-submit">Responder</button>
                    </div>
                    <div id="riddle-feedback" class="hidden" style="margin-top: var(--sp-lg); font-size: var(--fs-sm); line-height: 1.5; text-align: left; padding: var(--sp-md); border-radius: 8px; background: var(--bg-glass); border: 1px solid var(--border-glass);"></div>
                </div>
            `;

            const inputEl = container.querySelector('#riddle-input');
            const submitBtn = container.querySelector('#riddle-submit');
            const feedbackEl = container.querySelector('#riddle-feedback');

            inputEl.focus();

            function check() {
                const userAns = normalizeText(inputEl.value);
                if (!userAns) return;

                inputEl.disabled = true;
                submitBtn.disabled = true;

                const isCorrect = riddle.answers.some(ans => normalizeText(ans) === userAns);
                
                feedbackEl.classList.remove('hidden');
                if (isCorrect) {
                    feedbackEl.style.borderColor = 'var(--green-500)';
                    feedbackEl.innerHTML = `
                        <p style="font-weight: 700; color: var(--green-400); margin-bottom: var(--sp-xs);">Resposta Correta! 🎉</p>
                        <p style="color: var(--text-secondary);">${riddle.explanation}</p>
                    `;
                } else {
                    feedbackEl.style.borderColor = 'var(--red-500)';
                    feedbackEl.innerHTML = `
                        <p style="font-weight: 700; color: var(--red-400); margin-bottom: var(--sp-xs);">Resposta Incorreta... 😢</p>
                        <p style="color: var(--text-secondary); margin-bottom: var(--sp-xs);">A resposta aceita era: <strong>${riddle.answers[0]}</strong></p>
                        <p style="color: var(--text-secondary);">${riddle.explanation}</p>
                    `;
                }

                setTimeout(() => {
                    onComplete({
                        score: isCorrect ? 100 : 0,
                        correct: isCorrect ? 1 : 0,
                        total: 1,
                        time: Math.round((Date.now() - startTime) / 1000),
                        detail: isCorrect ? 'Enigma resolvido' : 'Enigma incorreto'
                    });
                }, 4000);
            }

            submitBtn.addEventListener('click', check);
            inputEl.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') check();
            });
        }
    });

    return exercises;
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
