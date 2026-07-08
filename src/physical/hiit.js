/**
 * MindForge — HIIT Timer
 * Interactive interval training timer with Tabata and custom presets.
 */
import * as Audio from '../core/audio.js';
import * as utils from '../core/utils.js';

export const hiit = {
    id: 'hiit-timer',
    name: 'Timer HIIT',
    description: 'Treino intervalado de alta intensidade. Alterne períodos de esforço e descanso para máximo benefício neurotrófico.',
    icon: '<i class="ph ph-fire"></i>',

    presets: [
        { name: 'Tabata Clássico', work: 20, rest: 10, rounds: 8, sets: 1, desc: '4 min' },
        { name: 'HIIT Iniciante', work: 30, rest: 30, rounds: 8, sets: 1, desc: '8 min' },
        { name: 'HIIT Intermediário', work: 40, rest: 20, rounds: 10, sets: 2, desc: '20 min' },
        { name: 'HIIT Avançado', work: 45, rest: 15, rounds: 12, sets: 2, desc: '24 min' }
    ],

    exercises: [
        { name: 'Jumping Jacks', emoji: '🏃', met: 8 },
        { name: 'Agachamentos', emoji: '🦵', met: 5 },
        { name: 'Flexões', emoji: '<i class="ph ph-barbell"></i>', met: 8 },
        { name: 'Burpees', emoji: '<i class="ph ph-fire"></i>', met: 10 },
        { name: 'Mountain Climbers', emoji: '<i class="ph-fill ph-mountains"></i>', met: 8 },
        { name: 'Prancha', emoji: '<i class="ph ph-flower-lotus"></i>', met: 4 },
        { name: 'Polichinelos', emoji: '<i class="ph-fill ph-star"></i>', met: 7 },
        { name: 'Corrida no Lugar', emoji: '🏃‍♂️', met: 8 },
        { name: 'Abdominais', emoji: '<i class="ph ph-fire"></i>', met: 5 },
        { name: 'Lunges', emoji: '🦿', met: 6 }
    ],

    renderPresetSelector(container, onStart) {
        const self = this;
        container.innerHTML = `
            <div class="page-header" style="animation: fadeInUp 0.4s ease;">
                <h1><i class="ph ph-fire"></i> Timer HIIT</h1>
                <p>Escolha um treino ou crie o seu</p>
            </div>
            <div class="exercise-list" style="animation: fadeInUp 0.5s ease;">
                ${this.presets.map((p, i) => `
                    <div class="exercise-item" data-preset="${i}">
                        <span class="exercise-item-icon"><i class="ph ph-stopwatch"></i></span>
                        <div class="exercise-item-info">
                            <div class="exercise-item-name">${p.name}</div>
                            <div class="exercise-item-desc">${p.work}s esforço / ${p.rest}s descanso — ${p.rounds} rounds — ${p.desc}</div>
                        </div>
                        <div class="category-arrow">→</div>
                    </div>
                `).join('')}
            </div>
            <div style="margin-top: var(--sp-xl); animation: fadeInUp 0.6s ease;">
                <h3 class="section-title">Personalizado</h3>
                <div class="glass-card">
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap: var(--sp-md);">
                        <div>
                            <label style="font-size: var(--fs-xs); color: var(--text-muted); display:block; margin-bottom:4px;">Esforço (seg)</label>
                            <input type="number" class="math-input" id="custom-work" value="30" min="5" max="120" style="width:100%;">
                        </div>
                        <div>
                            <label style="font-size: var(--fs-xs); color: var(--text-muted); display:block; margin-bottom:4px;">Descanso (seg)</label>
                            <input type="number" class="math-input" id="custom-rest" value="15" min="5" max="120" style="width:100%;">
                        </div>
                        <div>
                            <label style="font-size: var(--fs-xs); color: var(--text-muted); display:block; margin-bottom:4px;">Rounds</label>
                            <input type="number" class="math-input" id="custom-rounds" value="8" min="1" max="20" style="width:100%;">
                        </div>
                        <div>
                            <label style="font-size: var(--fs-xs); color: var(--text-muted); display:block; margin-bottom:4px;">Séries</label>
                            <input type="number" class="math-input" id="custom-sets" value="1" min="1" max="5" style="width:100%;">
                        </div>
                    </div>
                    <button class="btn btn-primary btn-block" id="start-custom" style="margin-top: var(--sp-md);">Começar Personalizado</button>
                </div>
            </div>
        `;

        container.querySelectorAll('.exercise-item').forEach(item => {
            item.addEventListener('click', () => {
                const preset = self.presets[parseInt(item.dataset.preset)];
                onStart(preset);
            });
        });

        container.querySelector('#start-custom').addEventListener('click', () => {
            onStart({
                name: 'Personalizado',
                work: parseInt(container.querySelector('#custom-work').value) || 30,
                rest: parseInt(container.querySelector('#custom-rest').value) || 15,
                rounds: parseInt(container.querySelector('#custom-rounds').value) || 8,
                sets: parseInt(container.querySelector('#custom-sets').value) || 1
            });
        });
    },

    renderTimer(container, preset, onFinish) {
        const exercises = utils.shuffleArray([...this.exercises]);

        let currentSet = 1;
        let currentRound = 1;
        let phase = 'countdown'; // countdown, work, rest, done
        let timeLeft = 3; // 3 second countdown
        let totalTime = 0;
        let interval = null;
        let paused = false;

        function getExercise(round) {
            return exercises[(round - 1) % exercises.length];
        }

        function render() {
            const ex = getExercise(currentRound);
            const isWork = phase === 'work';
            const isRest = phase === 'rest';
            const isCountdown = phase === 'countdown';

            const phaseColor = isWork ? 'var(--red-400)' : isRest ? 'var(--green-400)' : 'var(--cyan-400)';
            const phaseText = isWork ? 'ESFORÇO' : isRest ? 'DESCANSO' : isCountdown ? 'PREPARE-SE' : 'FIM';
            const totalDuration = isWork ? preset.work : isRest ? preset.rest : 3;
            const percent = (timeLeft / totalDuration) * 100;

            // SVG circle timer
            const radius = 100;
            const circumference = 2 * Math.PI * radius;
            const dashoffset = circumference * (1 - percent / 100);

            container.innerHTML = `
                <div class="exercise-score-bar">
                    <span>Série: <span class="score-value">${currentSet}/${preset.sets}</span></span>
                    <span>Round: <span class="score-value">${currentRound}/${preset.rounds}</span></span>
                </div>
                <div class="exercise-area">
                    <div class="hiit-phase" style="color: ${phaseColor}; font-weight:800; font-family: var(--font-heading); font-size: var(--fs-lg); margin-bottom: var(--sp-md);">
                        ${phaseText}
                    </div>

                    <div class="hiit-timer-circle">
                        <svg width="240" height="240" viewBox="0 0 240 240">
                            <circle cx="120" cy="120" r="${radius}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="8"/>
                            <circle cx="120" cy="120" r="${radius}" fill="none" stroke="${phaseColor}" stroke-width="8"
                                stroke-dasharray="${circumference}" stroke-dashoffset="${dashoffset}"
                                stroke-linecap="round" transform="rotate(-90 120 120)"
                                style="transition: stroke-dashoffset 0.5s linear;"/>
                        </svg>
                        <div class="hiit-time-display" style="color: ${phaseColor};">
                            ${timeLeft}
                        </div>
                    </div>

                    ${isWork ? `
                        <div style="margin-top: var(--sp-md); text-align:center;">
                            <span style="font-size: 2.5rem;">${ex.emoji}</span>
                            <p style="font-weight: 700; margin-top: var(--sp-sm);">${ex.name}</p>
                        </div>
                    ` : isRest ? `
                        <div style="margin-top: var(--sp-md); text-align:center;">
                            <p style="color: var(--text-secondary);">Próximo: ${getExercise(currentRound + 1).emoji} ${getExercise(currentRound + 1).name}</p>
                        </div>
                    ` : ''}

                    <div style="display: flex; gap: var(--sp-md); margin-top: var(--sp-xl);">
                        <button class="btn btn-secondary" id="hiit-pause">${paused ? '<i class="ph-fill ph-play-circle"></i> Continuar' : '⏸️ Pausar'}</button>
                        <button class="btn btn-ghost" id="hiit-stop">⏹️ Parar</button>
                    </div>
                </div>
            `;

            container.querySelector('#hiit-pause').addEventListener('click', () => {
                paused = !paused;
                render();
            });

            container.querySelector('#hiit-stop').addEventListener('click', () => {
                clearInterval(interval);
                onFinish(totalTime);
            });
        }

        function tick() {
            if (paused) return;

            timeLeft--;
            totalTime++;

            if (timeLeft <= 3 && timeLeft > 0 && phase !== 'rest') {
                Audio.playBeat(600, 0.05);
            }

            if (timeLeft <= 0) {
                Audio.vibrate(200);

                if (phase === 'countdown') {
                    phase = 'work';
                    timeLeft = preset.work;
                    Audio.playBeat(1000, 0.1);
                } else if (phase === 'work') {
                    if (currentRound >= preset.rounds && currentSet >= preset.sets) {
                        phase = 'done';
                        clearInterval(interval);
                        Audio.vibrate([200, 100, 200, 100, 200]);
                        onFinish(totalTime);
                        return;
                    }
                    phase = 'rest';
                    timeLeft = preset.rest;
                    Audio.playBeat(500, 0.08);
                } else if (phase === 'rest') {
                    currentRound++;
                    if (currentRound > preset.rounds) {
                        currentRound = 1;
                        currentSet++;
                    }
                    phase = 'work';
                    timeLeft = preset.work;
                    Audio.playBeat(1000, 0.1);
                }
            }

            render();
        }

        render();
        interval = utils.registerTimer(setInterval(tick, 1000));
    }
};
