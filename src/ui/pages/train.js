/**
 * MindForge - Train Pages
 */
import * as Storage from '../../data/storage.js';
import { Exercises } from '../../exercises/index.js';
import { CATEGORIES, findExercise, normalizeDifficulty } from '../categories.js';

export async function renderTrain(container) {
    container.innerHTML = `
        <div class="page-header" style="animation: fadeInUp 0.4s ease;">
            <h1><i class="ph ph-brain"></i> Treino Cognitivo</h1>
            <p>Escolha uma categoria para treinar</p>
        </div>
        <div class="category-grid" style="animation: fadeInUp 0.5s ease;">
            ${Object.entries(CATEGORIES).map(([key, cat]) => {
                const catExercises = Exercises[key] || [];
                if (catExercises.length === 0) return '';
                return `
                    <div class="category-card" data-nav="#train/${key}">
                        <div class="category-icon ${key}">${cat.icon}</div>
                        <div class="category-info">
                            <div class="category-name">${cat.name}</div>
                            <div class="category-desc">${cat.desc}</div>
                        </div>
                        <div style="font-size:var(--fs-xs);color:var(--text-muted);flex-shrink:0;">${catExercises.length}</div>
                        <div class="category-arrow">→</div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

export async function renderCategoryExercises(container, category) {
    const cat = CATEGORIES[category];
    const exercises = Exercises[category] || [];
    if (!cat || exercises.length === 0) { location.hash = '#train'; return; }

    container.innerHTML = `
        <div class="back-header" style="animation: fadeInUp 0.3s ease;">
            <button class="exercise-back-btn" data-nav="#train">←</button>
            <h2>${cat.icon} ${cat.name}</h2>
        </div>
        <p style="color: var(--text-secondary); margin-bottom: var(--sp-xl); animation: fadeInUp 0.4s ease;">${cat.desc}</p>
        <div class="exercise-list" style="animation: fadeInUp 0.5s ease;">
            ${exercises.map(ex => `
                <div class="exercise-item" data-id="${ex.id}">
                    <span class="exercise-item-icon">${ex.icon}</span>
                    <div class="exercise-item-info">
                        <div class="exercise-item-name">${ex.name}</div>
                        <div class="exercise-item-desc">${ex.description}</div>
                    </div>
                    <div class="category-arrow">→</div>
                </div>
            `).join('')}
        </div>
    `;

    container.querySelectorAll('.exercise-item').forEach(item => {
        item.addEventListener('click', () => showDifficultyPicker(item.dataset.id));
    });
}

export async function showDifficultyPicker(exerciseId) {
    const exercise = findExercise(exerciseId);
    if (!exercise) return;
    const settings = await Storage.getSettings();

    const overlay = document.createElement('div');
    overlay.className = 'modal';
    overlay.innerHTML = `
        <div class="modal-backdrop" id="diff-backdrop"></div>
        <div class="modal-content glass-card" style="text-align: center;">
            <div style="font-size: 3rem; margin-bottom: var(--sp-md);">${exercise.icon}</div>
            <h3 style="font-family: var(--font-heading); font-weight: 700; margin-bottom: var(--sp-sm);">${exercise.name}</h3>
            <p style="color: var(--text-secondary); font-size: var(--fs-sm); margin-bottom: var(--sp-lg);">${exercise.description}</p>
            <p style="color: var(--text-muted); font-size: var(--fs-sm); margin-bottom: var(--sp-md);">Escolha a dificuldade:</p>
            <div class="difficulty-selector">
                <button class="diff-btn ${settings.difficulty === 1 ? 'active' : ''}" data-diff="1">Fácil<span class="diff-stars"><i class="ph-fill ph-star"></i></span></button>
                <button class="diff-btn ${settings.difficulty === 2 ? 'active' : ''}" data-diff="2">Médio<span class="diff-stars"><i class="ph-fill ph-star"></i><i class="ph-fill ph-star"></i></span></button>
                <button class="diff-btn ${settings.difficulty === 3 ? 'active' : ''}" data-diff="3">Difícil<span class="diff-stars"><i class="ph-fill ph-star"></i><i class="ph-fill ph-star"></i><i class="ph-fill ph-star"></i></span></button>
            </div>
            <button class="btn btn-primary btn-block btn-lg" id="play-exercise">Jogar <i class="ph-fill ph-play-circle"></i></button>
        </div>
    `;

    document.body.appendChild(overlay);
    let selectedDiff = normalizeDifficulty(settings.difficulty);

    overlay.querySelectorAll('.diff-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            overlay.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedDiff = normalizeDifficulty(btn.dataset.diff);
        });
    });

    overlay.querySelector('#diff-backdrop').addEventListener('click', () => overlay.remove());
    overlay.querySelector('#play-exercise').addEventListener('click', async () => {
        await Storage.updateSettings({ difficulty: selectedDiff });
        overlay.remove();
        location.hash = `#exercise/${exerciseId}/${selectedDiff}`;
    });
}
