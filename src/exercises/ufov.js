import * as utils from '../core/utils.js';
import { ufovExposure } from '../training/params.js';
/**
 * MindForge — UFOV (Useful Field of View) Training
 * Based on the ACTIVE clinical study. Train speed of processing
 * by identifying center objects while locating peripheral targets.
 */

export const ufov = {
    id: 'ufov-training',
    name: 'Campo Visual (UFOV)',
    description: 'Diga o que apareceu no centro e onde surgiu o alvo na borda, num piscar de olhos. Inspirado na tarefa de campo visual usada no estudo ACTIVE.',
    category: 'advanced',
    icon: '<i class="ph ph-eye"></i>',
    init(container, difficulty, onComplete, opts = {}) {
        const totalRounds = difficulty === 1 ? 15 : difficulty === 2 ? 20 : 25;
        let round = 0;
        let correct = 0;
        let exposureTime = opts.level
            ? ufovExposure(opts.level)
            : difficulty === 1 ? 250 : difficulty === 2 ? 180 : 120; // ms
        const minExposure = 32; // ~2 frames at 60fps
        const startTime = Date.now();

        const centerObjects = ['🚗', '🚛'];
        const peripheralPositions = [
            { label: '↑', angle: 0 },
            { label: '↗', angle: 45 },
            { label: '→', angle: 90 },
            { label: '↘', angle: 135 },
            { label: '↓', angle: 180 },
            { label: '↙', angle: 225 },
            { label: '←', angle: 270 },
            { label: '↖', angle: 315 }
        ];

        function showRound() {
            if (round >= totalRounds) {
                const time = Math.round((Date.now() - startTime) / 1000);
                const score = Math.round((correct / totalRounds) * 100);
                return onComplete({
                    score,
                    correct,
                    total: totalRounds,
                    time,
                    detail: `${correct}/${totalRounds} | Exposição: ${exposureTime}ms`
                });
            }

            round++;
            const centerObj = centerObjects[Math.floor(Math.random() * 2)];
            const targetPos = Math.floor(Math.random() * 8);
            const includePeripheral = difficulty >= 2 || round > 5;
            const includeDistractors = difficulty >= 3 || round > 10;

            // Phase 1: Show stimulus
            container.innerHTML = `
                <div class="exercise-score-bar">
                    <span>Rodada: <span class="score-value">${round}/${totalRounds}</span></span>
                    <span>Exposição: <span class="score-value" style="color:var(--cyan-400);">${exposureTime}ms</span></span>
                </div>
                <div class="exercise-area">
                    <div class="ufov-field" id="ufov-field">
                        <div class="ufov-center" id="ufov-center">${centerObj}</div>
                        ${includePeripheral ? peripheralPositions.map((p, i) => {
                            const r = 130;
                            const rad = (p.angle - 90) * Math.PI / 180;
                            const x = Math.cos(rad) * r;
                            const y = Math.sin(rad) * r;
                            const isTarget = i === targetPos;
                            const isDistractor = includeDistractors && !isTarget && Math.random() > 0.5;
                            const content = isTarget ? '<i class="ph-fill ph-star"></i>' : isDistractor ? '△' : '';
                            return `<div class="ufov-peripheral" style="transform: translate(${x}px, ${y}px);" data-pos="${i}">${content}</div>`;
                        }).join('') : ''}
                    </div>
                </div>
            `;

            // Hide after exposure time
            utils.registerTimer(setTimeout(() => {
                const field = container.querySelector('#ufov-field');
                if (!field) return;

                // Mask the field
                field.innerHTML = `
                    <div class="ufov-mask">
                        <div style="font-size: 3rem;"><i class="ph ph-target"></i></div>
                    </div>
                `;

                // Ask center question
                showCenterQuestion(centerObj, includePeripheral, targetPos);
            }, exposureTime));
        }

        function showCenterQuestion(correctObj, hasPeripheral, targetPos) {
            const questionArea = document.createElement('div');
            questionArea.className = 'ufov-question';
            questionArea.innerHTML = `
                <p style="color: var(--text-secondary); margin-bottom: var(--sp-md);">O que estava no centro?</p>
                <div class="match-buttons" style="max-width: 300px;">
                    <button class="btn btn-secondary btn-lg ufov-answer" data-answer="🚗" style="font-size: 2rem;">🚗</button>
                    <button class="btn btn-secondary btn-lg ufov-answer" data-answer="🚛" style="font-size: 2rem;">🚛</button>
                </div>
            `;

            const area = container.querySelector('.exercise-area');
            area.appendChild(questionArea);

            let centerCorrect = false;
            questionArea.querySelectorAll('.ufov-answer').forEach(btn => {
                btn.addEventListener('click', () => {
                    centerCorrect = btn.dataset.answer === correctObj;

                    if (centerCorrect) {
                        btn.style.borderColor = 'var(--green-500)';
                        btn.style.background = 'rgba(34,197,94,0.15)';
                    } else {
                        btn.style.borderColor = 'var(--red-500)';
                        btn.style.background = 'rgba(239,68,68,0.15)';
                    }

                    if (hasPeripheral) {
                        utils.registerTimer(setTimeout(() => showPeripheralQuestion(centerCorrect, targetPos), 400));
                    } else {
                        if (centerCorrect) {
                            correct++;
                            exposureTime = Math.max(minExposure, exposureTime - 10);
                        } else {
                            exposureTime = Math.min(400, exposureTime + 20);
                        }
                        utils.registerTimer(setTimeout(() => showRound(), 500));
                    }
                });
            });
        }

        function showPeripheralQuestion(centerCorrect, targetPos) {
            container.querySelector('.exercise-area').innerHTML = `
                <p style="color: var(--text-secondary); margin-bottom: var(--sp-md); text-align:center;">Onde estava a <i class="ph-fill ph-star"></i>?</p>
                <div class="ufov-answer-grid">
                    ${peripheralPositions.map((p, i) => `
                        <div class="ufov-answer-pos" data-pos="${i}">${p.label}</div>
                    `).join('')}
                </div>
            `;

            container.querySelectorAll('.ufov-answer-pos').forEach(pos => {
                pos.addEventListener('click', () => {
                    const chosen = parseInt(pos.dataset.pos);
                    const peripheralCorrect = chosen === targetPos;

                    if (peripheralCorrect) {
                        pos.style.background = 'rgba(34,197,94,0.3)';
                        pos.style.borderColor = 'var(--green-500)';
                    } else {
                        pos.style.background = 'rgba(239,68,68,0.3)';
                        pos.style.borderColor = 'var(--red-500)';
                        const correctEl = container.querySelector(`[data-pos="${targetPos}"]`);
                        if (correctEl) {
                            correctEl.style.background = 'rgba(34,197,94,0.3)';
                            correctEl.style.borderColor = 'var(--green-500)';
                        }
                    }

                    if (centerCorrect && peripheralCorrect) {
                        correct++;
                        exposureTime = Math.max(minExposure, exposureTime - 15);
                    } else {
                        exposureTime = Math.min(400, exposureTime + 20);
                    }

                    utils.registerTimer(setTimeout(() => showRound(), 500));
                });
            });
        }

        // Start
        container.innerHTML = `
            <div class="exercise-area" style="text-align:center;">
                <p style="font-size:var(--fs-lg); margin-bottom: var(--sp-md);">Prepare-se!</p>
                <p style="color: var(--text-secondary);">Identifique o objeto central<br>${difficulty >= 2 ? 'e localize a <i class="ph-fill ph-star"></i> na periferia' : ''}</p>
            </div>
        `;
        utils.registerTimer(setTimeout(() => showRound(), 1500));
    }
};
