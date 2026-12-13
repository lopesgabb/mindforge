/**
 * Mentis: cronômetro de treino intervalado (esforço e pausa).
 */
import * as Audio from '../core/audio.js';
import * as utils from '../core/utils.js';
import { toRoman } from '../ui/roman.js';

const clampInt = (value, min, max, fallback) => {
    const n = parseInt(value, 10);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
};

export const hiit = {
    id: 'hiit-timer',
    name: 'Treino intervalado',
    description: 'Blocos curtos de esforço e pausa, sem equipamento.',
    icon: '<i class="ph ph-fire"></i>',

    presets: [
        { name: 'Tabata', work: 20, rest: 10, rounds: 8, sets: 1 },
        { name: 'Primeiros passos', work: 30, rest: 30, rounds: 8, sets: 1 },
        { name: 'Intermediário', work: 40, rest: 20, rounds: 10, sets: 2 },
        { name: 'Avançado', work: 45, rest: 15, rounds: 12, sets: 2 }
    ],

    exercises: [
        { name: 'Polichinelo' },
        { name: 'Agachamento' },
        { name: 'Flexão' },
        { name: 'Burpee' },
        { name: 'Escalador' },
        { name: 'Prancha' },
        { name: 'Corrida parada' },
        { name: 'Abdominal' },
        { name: 'Afundo' },
        { name: 'Ponte de glúteo' }
    ],

    totalSeconds(p) {
        return p.sets * (p.rounds * p.work + (p.rounds - 1) * p.rest);
    },

    renderPresetSelector(container, onStart) {
        const minutes = (p) => Math.round(this.totalSeconds(p) / 60);
        container.innerHTML = `
            <p class="agora-lead">Escolha um ritmo. O cronômetro avisa com som e vibração quando mudar de fase.</p>
            <ol class="agora-index">
                ${this.presets.map((p, i) => `
                    <li>
                        <button type="button" class="agora-index-row" data-preset="${i}">
                            <span class="num">${toRoman(i + 1)}</span>
                            <span class="body">
                                <span class="name">${p.name}</span>
                                <span class="desc">${p.work} s de esforço, ${p.rest} s de pausa, ${p.rounds} rodadas${p.sets > 1 ? ` × ${p.sets} séries` : ''}</span>
                            </span>
                            <span class="meta">${minutes(p)} MIN</span>
                        </button>
                    </li>
                `).join('')}
            </ol>

            <form class="hiit-custom" id="hiit-custom">
                <h2 class="agora-section">Do seu jeito</h2>
                <div class="sleep-times hiit-fields">
                    <label class="sleep-field"><span>Esforço (s)</span><input type="number" inputmode="numeric" class="sleep-input" id="custom-work" value="30" min="5" max="120" required></label>
                    <label class="sleep-field"><span>Pausa (s)</span><input type="number" inputmode="numeric" class="sleep-input" id="custom-rest" value="15" min="5" max="120" required></label>
                    <label class="sleep-field"><span>Rodadas</span><input type="number" inputmode="numeric" class="sleep-input" id="custom-rounds" value="8" min="1" max="20" required></label>
                    <label class="sleep-field"><span>Séries</span><input type="number" inputmode="numeric" class="sleep-input" id="custom-sets" value="1" min="1" max="5" required></label>
                </div>
                <button class="btn btn-primary btn-block btn-lg" type="submit">Começar</button>
            </form>
        `;

        container.querySelectorAll('[data-preset]').forEach(item => {
            item.addEventListener('click', () => onStart(this.presets[Number(item.dataset.preset)]));
        });

        container.querySelector('#hiit-custom').addEventListener('submit', (event) => {
            event.preventDefault();
            const val = (id) => container.querySelector(id).value;
            onStart({
                name: 'Do seu jeito',
                work: clampInt(val('#custom-work'), 5, 120, 30),
                rest: clampInt(val('#custom-rest'), 5, 120, 15),
                rounds: clampInt(val('#custom-rounds'), 1, 20, 8),
                sets: clampInt(val('#custom-sets'), 1, 5, 1)
            });
        });
    },

    renderTimer(container, preset, onFinish) {
        const exercises = utils.shuffleArray([...this.exercises]);
        const exerciseFor = (round) => exercises[(round - 1) % exercises.length].name;

        let currentSet = 1;
        let currentRound = 1;
        let phase = 'countdown';
        let timeLeft = 3;
        let totalTime = 0;
        let paused = false;
        let interval = null;

        const radius = 100;
        const circumference = 2 * Math.PI * radius;

        // A tela é montada uma vez; a cada segundo só os textos mudam (não perde o foco dos botões).
        container.innerHTML = `
            <div class="hiit-run" data-phase="countdown">
                <ol class="agora-steps" aria-label="Rodadas">
                    ${Array.from({ length: preset.rounds }, (_, i) => `<li>${toRoman(i + 1)}</li>`).join('')}
                </ol>
                <div class="hiit-meta"><span id="hiit-set"></span><span id="hiit-round"></span></div>
                <div class="hiit-phase" id="hiit-phase"></div>
                <div class="hiit-timer-circle">
                    <svg width="240" height="240" viewBox="0 0 240 240" aria-hidden="true">
                        <circle cx="120" cy="120" r="${radius}" fill="none" stroke="var(--line)" stroke-width="6"/>
                        <circle id="hiit-ring" cx="120" cy="120" r="${radius}" fill="none" stroke="currentColor" stroke-width="6"
                            stroke-dasharray="${circumference}" stroke-dashoffset="0" transform="rotate(-90 120 120)"/>
                    </svg>
                    <div class="hiit-time-display" id="hiit-time" aria-hidden="true"></div>
                </div>
                <p class="hiit-move" id="hiit-move"></p>
                <p class="sr-only" id="hiit-live" role="status" aria-live="polite"></p>
                <div class="agora-actions">
                    <button type="button" class="btn btn-secondary btn-lg" id="hiit-pause">Pausar</button>
                    <button type="button" class="btn btn-ghost btn-lg" id="hiit-stop">Encerrar</button>
                </div>
            </div>
        `;

        const el = (id) => container.querySelector(id);
        const run = el('.hiit-run');
        const steps = [...container.querySelectorAll('.agora-steps li')];
        let lastAnnounced = '';

        function update() {
            const label = { countdown: 'Prepare-se', work: 'Esforço', rest: 'Pausa' }[phase] || 'Fim';
            const duration = phase === 'work' ? preset.work : phase === 'rest' ? preset.rest : 3;
            run.dataset.phase = phase;
            el('#hiit-phase').textContent = label;
            el('#hiit-time').textContent = timeLeft;
            el('#hiit-ring').setAttribute('stroke-dashoffset', String(circumference * (1 - timeLeft / duration)));
            el('#hiit-set').textContent = preset.sets > 1 ? `Série ${toRoman(currentSet)} de ${toRoman(preset.sets)}` : '';
            el('#hiit-round').textContent = `Rodada ${currentRound} de ${preset.rounds}`;
            const move = phase === 'rest' ? `A seguir: ${exerciseFor(currentRound + 1)}` : exerciseFor(currentRound);
            el('#hiit-move').textContent = move;
            steps.forEach((li, i) => {
                li.classList.toggle('done', i + 1 < currentRound);
                li.classList.toggle('current', i + 1 === currentRound);
            });
            // Leitor de tela ouve só as mudanças de fase, não cada segundo.
            const announce = `${label}. ${move}.`;
            if (announce !== lastAnnounced) {
                el('#hiit-live').textContent = announce;
                lastAnnounced = announce;
            }
        }

        el('#hiit-pause').addEventListener('click', () => {
            paused = !paused;
            el('#hiit-pause').textContent = paused ? 'Continuar' : 'Pausar';
            el('#hiit-live').textContent = paused ? 'Pausado.' : 'Continuando.';
        });

        el('#hiit-stop').addEventListener('click', () => {
            clearInterval(interval);
            onFinish(totalTime);
        });

        function tick() {
            if (paused) return;
            timeLeft--;
            totalTime++;

            if (timeLeft <= 3 && timeLeft > 0 && phase !== 'rest') Audio.playBeat(600, 0.05);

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
                        // Fim da série: recomeça a contagem de rodadas.
                        currentRound = 1;
                        currentSet++;
                    }
                    phase = 'work';
                    timeLeft = preset.work;
                    Audio.playBeat(1000, 0.1);
                }
            }
            update();
        }

        update();
        interval = utils.registerTimer(setInterval(tick, 1000));
    }
};
