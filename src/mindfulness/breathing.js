import * as Audio from '../core/audio.js';
import * as utils from '../core/utils.js';
/**
 * MindForge — Guided Breathing
 * Animated breathing exercises for focus and mental hygiene.
 */

export const breathing = {
    id: 'breathing',
    name: 'Respiração Guiada',
    description: 'Exercícios respiratórios com animação para aumentar foco, reduzir estresse e melhorar a substância cinzenta do córtex pré-frontal.',
    icon: '<i class="ph ph-wind"></i>',

    techniques: [
        {
            name: 'Box Breathing (4-4-4-4)',
            desc: 'Técnica militar para foco e calma',
            phases: [
                { name: 'Inspire', duration: 4, action: 'expand' },
                { name: 'Segure', duration: 4, action: 'hold' },
                { name: 'Expire', duration: 4, action: 'shrink' },
                { name: 'Segure', duration: 4, action: 'hold' }
            ]
        },
        {
            name: 'Relaxamento (4-7-8)',
            desc: 'Ideal antes de dormir',
            phases: [
                { name: 'Inspire', duration: 4, action: 'expand' },
                { name: 'Segure', duration: 7, action: 'hold' },
                { name: 'Expire', duration: 8, action: 'shrink' }
            ]
        },
        {
            name: 'Foco Rápido (4-4)',
            desc: 'Sessão rápida de concentração',
            phases: [
                { name: 'Inspire', duration: 4, action: 'expand' },
                { name: 'Expire', duration: 4, action: 'shrink' }
            ]
        },
        {
            name: 'Energizante (2-2)',
            desc: 'Respiração rápida para energy',
            phases: [
                { name: 'Inspire', duration: 2, action: 'expand' },
                { name: 'Expire', duration: 2, action: 'shrink' }
            ]
        }
    ],

    durations: [
        { label: '3 min', seconds: 180 },
        { label: '5 min', seconds: 300 },
        { label: '10 min', seconds: 600 },
        { label: '15 min', seconds: 900 }
    ],

    renderSelector(container, onStart) {
        const self = this;
        container.innerHTML = `
            <div class="page-header" style="animation: fadeInUp 0.4s ease;">
                <h1><i class="ph ph-wind"></i> Respiração Guiada</h1>
                <p>Escolha uma técnica e duração</p>
            </div>
            <div class="exercise-list" style="animation: fadeInUp 0.5s ease; margin-bottom: var(--sp-xl);">
                ${this.techniques.map((t, i) => `
                    <div class="exercise-item breathing-tech ${i === 0 ? 'selected-tech' : ''}" data-tech="${i}" style="${i === 0 ? 'border-color: var(--violet-500); background: rgba(139,92,246,0.1);' : ''}">
                        <span class="exercise-item-icon"><i class="ph ph-wind"></i></span>
                        <div class="exercise-item-info">
                            <div class="exercise-item-name">${t.name}</div>
                            <div class="exercise-item-desc">${t.desc}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
            <h3 class="section-title" style="animation: fadeInUp 0.55s ease;">Duração</h3>
            <div class="difficulty-selector" style="animation: fadeInUp 0.6s ease;">
                ${this.durations.map((d, i) => `
                    <button class="diff-btn ${i === 0 ? 'active' : ''}" data-dur="${i}">${d.label}</button>
                `).join('')}
            </div>
            <button class="btn btn-primary btn-block btn-lg" id="start-breathing" style="margin-top: var(--sp-xl); animation: fadeInUp 0.65s ease;">
                Começar <i class="ph ph-flower-lotus"></i>
            </button>
        `;

        let selectedTech = 0;
        let selectedDur = 0;

        container.querySelectorAll('.breathing-tech').forEach(item => {
            item.addEventListener('click', () => {
                container.querySelectorAll('.breathing-tech').forEach(i => {
                    i.style.borderColor = '';
                    i.style.background = '';
                });
                item.style.borderColor = 'var(--violet-500)';
                item.style.background = 'rgba(139,92,246,0.1)';
                selectedTech = parseInt(item.dataset.tech);
            });
        });

        container.querySelectorAll('.diff-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                container.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                selectedDur = parseInt(btn.dataset.dur);
            });
        });

        container.querySelector('#start-breathing').addEventListener('click', () => {
            onStart(self.techniques[selectedTech], self.durations[selectedDur].seconds);
        });
    },

    renderSession(container, technique, totalSeconds, onFinish) {
        const phases = technique.phases;
        const cycleDuration = phases.reduce((sum, p) => sum + p.duration, 0);

        let elapsed = 0;
        let phaseIdx = 0;
        let phaseElapsed = 0;
        let cycles = 0;
        let interval = null;
        let active = true;

        function render() {
            const phase = phases[phaseIdx];
            const phaseProgress = phaseElapsed / phase.duration;
            const totalProgress = elapsed / totalSeconds;
            const remaining = totalSeconds - elapsed;
            const mins = Math.floor(remaining / 60);
            const secs = remaining % 60;

            // Circle size based on breathing action
            let circleScale;
            if (phase.action === 'expand') {
                circleScale = 0.5 + phaseProgress * 0.5;
            } else if (phase.action === 'shrink') {
                circleScale = 1.0 - phaseProgress * 0.5;
            } else {
                circleScale = phaseIdx > 0 && phases[phaseIdx - 1].action === 'expand' ? 1.0 : 0.5;
            }

            const circleSize = 100 + circleScale * 100; // 100px to 200px

            const phaseColor = phase.action === 'expand' ? 'var(--cyan-400)' : 
                               phase.action === 'shrink' ? 'var(--violet-400)' : 'var(--amber-400)';

            container.innerHTML = `
                <div class="exercise-area" style="min-height: 80vh; min-height: 80dvh; display: flex; flex-direction: column; align-items: center; justify-content: center;">
                    <div style="color: var(--text-muted); font-size: var(--fs-sm); margin-bottom: var(--sp-xl);">
                        ${mins}:${secs.toString().padStart(2, '0')} restantes • Ciclo ${cycles + 1}
                    </div>

                    <div class="breathing-circle" style="
                        width: ${circleSize}px;
                        height: ${circleSize}px;
                        border-radius: 50%;
                        background: radial-gradient(circle, ${phaseColor}33, ${phaseColor}11);
                        border: 3px solid ${phaseColor};
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        transition: width 1s ease, height 1s ease, border-color 0.5s ease;
                        box-shadow: 0 0 ${30 * circleScale}px ${phaseColor}44;
                    ">
                        <div style="text-align: center;">
                            <div style="font-family: var(--font-heading); font-size: var(--fs-2xl); font-weight: 700; color: ${phaseColor};">
                                ${phase.name}
                            </div>
                            <div style="font-size: var(--fs-3xl); font-weight: 800; color: var(--text-primary); margin-top: 4px;">
                                ${Math.ceil(phase.duration - phaseElapsed)}
                            </div>
                        </div>
                    </div>

                    <div class="progress-bar" style="width: 200px; margin-top: var(--sp-2xl);">
                        <div class="progress-fill" style="width: ${totalProgress * 100}%; transition: width 1s linear;"></div>
                    </div>

                    <button class="btn btn-ghost" id="stop-breathing" style="margin-top: var(--sp-xl);">
                        ⏹️ Encerrar
                    </button>
                </div>
            `;

            container.querySelector('#stop-breathing').addEventListener('click', () => {
                active = false;
                clearInterval(interval);
                onFinish(elapsed, cycles);
            });
        }

        function tick() {
            if (!active) return;

            elapsed++;
            phaseElapsed++;

            if (phaseElapsed >= phases[phaseIdx].duration) {
                phaseElapsed = 0;
                phaseIdx++;
                if (phaseIdx >= phases.length) {
                    phaseIdx = 0;
                    cycles++;
                }
                // Gentle vibration on phase change
                Audio.vibrate(50);
            }

            if (elapsed >= totalSeconds) {
                active = false;
                clearInterval(interval);
                Audio.vibrate([100, 50, 100]);
                onFinish(elapsed, cycles);
                return;
            }

            render();
        }

        render();
        interval = utils.registerTimer(setInterval(tick, 1000));
    }
};
