/**
 * Mentis: treino livre (áreas, exercícios e escolha de carga)
 */
import * as Storage from '../../data/storage.js';
import { CATALOG as Exercises, loadExercise } from '../../exercises/catalog.js';
import { CATEGORIES, findExercise, normalizeDifficulty } from '../categories.js';
import { toRoman } from '../roman.js';
import { DEFAULT_LEVEL } from '../../training/load.js';

async function loadsFor(list) {
    const stored = await Storage.getLoads();
    return Object.fromEntries(list.map(ex => [ex.id, stored[ex.id]?.level ?? DEFAULT_LEVEL]));
}

export async function renderTrain(container) {
    const entries = Object.entries(CATEGORIES).filter(([key]) => (Exercises[key] || []).length > 0);

    container.innerHTML = `
        <header class="agora-head">
            <div class="eyebrow">Treino livre</div>
            <h1 class="agora-h1">Escolha <em>o que treinar.</em></h1>
            <p class="agora-lead">Cada exercício guarda a sua carga. Ela sobe quando você vai bem e alivia quando pesa demais.</p>
        </header>
        <div class="grega" aria-hidden="true"></div>
        <ol class="agora-index">
            ${entries.map(([key, cat], i) => `
                <li>
                    <a class="agora-index-row" href="#train/${key}">
                        <span class="num">${toRoman(i + 1)}</span>
                        <span class="body">
                            <span class="name">${cat.name} <i class="word">${cat.word}</i></span>
                            <span class="desc">${cat.desc}</span>
                        </span>
                        <span class="meta">${Exercises[key].length}</span>
                    </a>
                </li>
            `).join('')}
        </ol>
    `;
}

export async function renderCategoryExercises(container, category) {
    const cat = CATEGORIES[category];
    const exercises = Exercises[category] || [];
    if (!cat || exercises.length === 0) { location.hash = '#train'; return; }
    const loads = await loadsFor(exercises);

    container.innerHTML = `
        <header class="agora-head">
            <a class="agora-back" href="#train">← Treino livre</a>
            <div class="eyebrow">${cat.word}</div>
            <h1 class="agora-h1">${cat.name}</h1>
            <p class="agora-lead">${cat.desc}</p>
        </header>
        <div class="grega" aria-hidden="true"></div>
        <ol class="agora-index">
            ${exercises.map((ex, i) => `
                <li>
                    <button type="button" class="agora-index-row" data-id="${ex.id}">
                        <span class="num">${toRoman(i + 1)}</span>
                        <span class="body">
                            <span class="name">${ex.name}</span>
                            <span class="desc">${ex.description}</span>
                        </span>
                        <span class="meta">CARGA ${toRoman(loads[ex.id])}</span>
                    </button>
                </li>
            `).join('')}
        </ol>
    `;

    container.querySelectorAll('[data-id]').forEach(item => {
        item.addEventListener('click', () => showDifficultyPicker(item.dataset.id));
    });
}

export async function showDifficultyPicker(exerciseId) {
    const exercise = findExercise(exerciseId);
    if (!exercise) return;
    loadExercise(exerciseId); // adianta o download enquanto a pessoa escolhe
    const cat = CATEGORIES[exercise.category] || { name: exercise.category };
    const level = await Storage.getLoadLevel(exerciseId);

    const overlay = document.createElement('div');
    overlay.className = 'modal';
    overlay.innerHTML = `
        <div class="modal-backdrop" id="diff-backdrop"></div>
        <div class="modal-content agora-sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
            <div class="eyebrow">${cat.name}</div>
            <h2 class="agora-sheet-title" id="sheet-title">${exercise.name}</h2>
            <p class="agora-lead">${exercise.description}</p>
            <div class="agora-load">
                <span class="eyebrow">Sua carga</span>
                <span class="agora-load-value">${toRoman(level)}</span>
                <span class="agora-load-of">de XX</span>
            </div>
            <button class="btn btn-primary btn-block btn-lg" id="play-adaptive">Treinar na sua carga</button>
            <details class="agora-free">
                <summary>Jogar sem mexer na carga</summary>
                <div class="difficulty-selector">
                    <button class="diff-btn" data-diff="1">Leve</button>
                    <button class="diff-btn" data-diff="2">Médio</button>
                    <button class="diff-btn" data-diff="3">Pesado</button>
                </div>
            </details>
        </div>
    `;

    document.body.appendChild(overlay);
    const close = () => { overlay.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);

    overlay.querySelector('#diff-backdrop').addEventListener('click', close);
    overlay.querySelector('#play-adaptive').addEventListener('click', () => {
        close();
        location.hash = `#exercise/${exerciseId}/auto`;
    });
    overlay.querySelectorAll('.diff-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            const diff = normalizeDifficulty(btn.dataset.diff);
            await Storage.updateSettings({ difficulty: diff });
            close();
            location.hash = `#exercise/${exerciseId}/${diff}`;
        });
    });
    overlay.querySelector('#play-adaptive').focus();
}
