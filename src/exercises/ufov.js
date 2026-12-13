import * as utils from '../core/utils.js';
import { ufovParams, levelForDifficulty } from '../training/params.js';
import { figure, figureName } from '../ui/figures.js';

/**
 * Campo Visual (UFOV): num relance, dizer qual figura estava no centro e onde
 * surgiu o alvo na borda. Uma máscara apaga a imagem logo depois, e o tempo de
 * exposição se ajusta a cada resposta (desce quando acerta, sobe quando erra).
 */

// 8 posições em volta do centro, na ordem da grade 3 × 3 (o meio fica vazio).
const POSITIONS = [
    { angle: 315, cell: 0, name: 'em cima, à esquerda' },
    { angle: 0, cell: 1, name: 'em cima' },
    { angle: 45, cell: 2, name: 'em cima, à direita' },
    { angle: 270, cell: 3, name: 'à esquerda' },
    { angle: 90, cell: 5, name: 'à direita' },
    { angle: 225, cell: 6, name: 'embaixo, à esquerda' },
    { angle: 180, cell: 7, name: 'embaixo' },
    { angle: 135, cell: 8, name: 'embaixo, à direita' }
];
const RADIUS = 38; // % do campo

export const ufov = {
    id: 'ufov-training',
    name: 'Campo Visual (UFOV)',
    description: 'Diga o que apareceu no centro e onde surgiu o alvo na borda, num piscar de olhos. Inspirado na tarefa de campo visual usada no estudo ACTIVE.',
    category: 'advanced',
    icon: '<i class="ph ph-eye"></i>',
    init(container, difficulty, onComplete, opts = {}) {
        const p = ufovParams(opts.level || levelForDifficulty(difficulty));
        const MIN = 34;
        const MAX = 400;
        let exposure = p.exposureMs;
        let round = 0;
        let correct = 0;
        const startTime = Date.now();

        const place = (angle) => {
            const rad = (angle - 90) * Math.PI / 180;
            return `left:${50 + Math.cos(rad) * RADIUS}%;top:${50 + Math.sin(rad) * RADIUS}%`;
        };

        function finish() {
            const time = Math.round((Date.now() - startTime) / 1000);
            onComplete({
                score: Math.round((correct / p.rounds) * 100),
                correct,
                total: p.rounds,
                time,
                detail: `${correct} de ${p.rounds} · exposição final ${exposure} ms`
            });
        }

        function adjust(right) {
            exposure = right ? Math.max(MIN, exposure - 12) : Math.min(MAX, exposure + 24);
        }

        function showRound() {
            if (round >= p.rounds) return finish();
            round++;
            const center = p.pair[Math.floor(Math.random() * 2)];
            const target = Math.floor(Math.random() * POSITIONS.length);

            container.innerHTML = `
                <div class="exercise-score-bar">
                    <span>Rodada <span class="score-value">${round}/${p.rounds}</span></span>
                    <span>Exposição <span class="score-value">${exposure} ms</span></span>
                </div>
                <div class="exercise-area">
                    <div class="ufov-field" id="ufov-field" aria-hidden="true">
                        <span class="ufov-fix">+</span>
                    </div>
                    <div id="ufov-ask"></div>
                </div>
            `;
            const field = container.querySelector('#ufov-field');

            // Ponto de fixação por 500 ms, depois o estímulo.
            utils.registerTimer(setTimeout(() => {
                field.innerHTML = `
                    <span class="ufov-center">${figure(center, 'solid', { size: 44, label: false })}</span>
                    ${p.peripheral ? POSITIONS.map((pos, i) => {
                        const isTarget = i === target;
                        const isDistractor = !isTarget && Math.random() < p.distractorRate;
                        if (!isTarget && !isDistractor) return '';
                        const fig = isTarget ? figure('star', 'solid', { size: 30, label: false }) : figure('triangle', 'outline', { size: 26, label: false });
                        return `<span class="ufov-peripheral" style="${place(pos.angle)}">${fig}</span>`;
                    }).join('') : ''}
                `;
                // Máscara: textura de figuras que apaga a imagem da retina.
                utils.registerTimer(setTimeout(() => {
                    field.innerHTML = `<span class="ufov-mask">${Array.from({ length: 49 }, (_, i) =>
                        figure(['cross', 'hexagon', 'diamond', 'arch'][i % 4], i % 3 ? 'outline' : 'half', { size: 22, rotate: (i * 37) % 360, label: false })).join('')}</span>`;
                    utils.registerTimer(setTimeout(() => askCenter(center, target), 300));
                }, exposure));
            }, 500));
        }

        function askCenter(center, target) {
            const ask = container.querySelector('#ufov-ask');
            ask.innerHTML = `
                <p class="exercise-prompt">Qual figura estava no centro?</p>
                <div class="match-buttons ufov-pair">
                    ${p.pair.map(s => `<button type="button" class="btn btn-secondary btn-lg ufov-answer" data-answer="${s}" aria-label="${figureName(s)}">${figure(s, 'solid', { size: 36, label: false })}</button>`).join('')}
                </div>
            `;
            ask.querySelector('.ufov-answer').focus();
            ask.querySelectorAll('.ufov-answer').forEach(btn => btn.addEventListener('click', () => {
                if (ask.dataset.done) return;
                ask.dataset.done = '1';
                const centerRight = btn.dataset.answer === center;
                btn.classList.add(centerRight ? 'correct' : 'wrong');
                if (!p.peripheral) {
                    if (centerRight) correct++;
                    adjust(centerRight);
                    utils.registerTimer(setTimeout(showRound, 500));
                } else {
                    utils.registerTimer(setTimeout(() => askWhere(centerRight, target), 350));
                }
            }));
        }

        function askWhere(centerRight, target) {
            const ask = container.querySelector('#ufov-ask');
            const cells = Array.from({ length: 9 }, (_, cell) => {
                const i = POSITIONS.findIndex(pos => pos.cell === cell);
                if (i < 0) return '<span class="ufov-answer-mid" aria-hidden="true">+</span>';
                return `<button type="button" class="ufov-answer-pos" data-pos="${i}" aria-label="${POSITIONS[i].name}"></button>`;
            }).join('');
            ask.innerHTML = `
                <p class="exercise-prompt">Onde estava a estrela?</p>
                <div class="ufov-answer-grid">${cells}</div>
            `;
            const grid = ask.querySelector('.ufov-answer-grid');
            grid.addEventListener('click', (e) => {
                const btn = e.target.closest('.ufov-answer-pos');
                if (!btn || grid.dataset.done) return;
                grid.dataset.done = '1';
                const whereRight = Number(btn.dataset.pos) === target;
                btn.classList.add(whereRight ? 'correct' : 'wrong');
                if (!whereRight) grid.querySelector(`[data-pos="${target}"]`)?.classList.add('correct');
                const right = centerRight && whereRight;
                if (right) correct++;
                adjust(right);
                utils.registerTimer(setTimeout(showRound, 600));
            });
        }

        container.innerHTML = `
            <div class="exercise-area agora-ready">
                <p class="exercise-prompt">Olhe para a cruz no meio.</p>
                <p class="exercise-hint">A imagem dura só um instante. Diga qual figura estava no centro${p.peripheral ? ' e onde surgiu a estrela na borda' : ''}.</p>
            </div>
        `;
        utils.registerTimer(setTimeout(showRound, 1800));
    }
};
