import * as utils from '../core/utils.js';
import { oddFinderParams, stroopParams, schulteParams, levelForDifficulty } from '../training/params.js';
import { SHAPES, FILLS, figure } from '../ui/figures.js';
/**
 * Mentis: exercícios de atenção
 * 1. Teste Stroop (Stroop Challenge)
 * 2. Encontre o Diferente (Focus Finder)
 * 3. Tabela de Schulte (Schulte Table)
 */

export const attention = [
    {
        id: 'stroop-test',
        name: 'Teste Stroop',
        description: 'A palavra diz uma cor e a tinta mostra outra. Responda a cor da tinta e ignore a palavra.',
        category: 'attention',
        icon: '',
        init(container, difficulty, onComplete, opts = {}) {
            const p = stroopParams(opts.level || levelForDifficulty(difficulty));
            let timeLeft = p.time;
            let right = 0;
            let wrong = 0;
            let timerInterval = null;

            // Tons que leem bem sobre a pedra clara (amarelo some no fundo claro).
            const colorMap = {
                VERMELHO: '#B42318',
                AZUL: '#1D4F91',
                VERDE: '#1E6B37',
                PRETO: '#1A1816',
                ROXO: '#5E3A8C',
                LARANJA: '#C2410C'
            };
            const names = Object.keys(colorMap);
            const pickName = (not) => {
                let n;
                do n = names[Math.floor(Math.random() * names.length)]; while (n === not);
                return n;
            };

            function next() {
                const word = pickName();
                const ink = Math.random() < p.congruentRate ? word : pickName(word);
                const framed = word !== ink && Math.random() < p.switchRate;
                const answer = framed ? word : ink;
                // A palavra e a tinta estão sempre entre as opções: só a regra decide.
                const opts4 = new Set([word, ink]);
                while (opts4.size < 4) opts4.add(pickName());
                return { word, ink, framed, answer, options: utils.shuffleArray([...opts4]) };
            }

            container.innerHTML = `
                <div class="exercise-score-bar">
                    <span>Tempo <span class="score-value exercise-timer" id="timer">${timeLeft}s</span></span>
                    <span>Acertos <span class="score-value" id="correct-count">0</span></span>
                </div>
                <div class="exercise-area">
                    <p class="exercise-prompt">Qual é a cor da tinta?</p>
                    ${p.switchRate ? '<p class="exercise-hint">Se a palavra vier numa moldura, responda o que está escrito.</p>' : ''}
                    <div class="stroop-word" id="stroop-word" aria-live="polite"></div>
                    <div class="stroop-options" id="stroop-options"></div>
                    <p class="exercise-hint">Teclas 1 a 4 também respondem.</p>
                </div>
            `;
            const wordEl = container.querySelector('#stroop-word');
            const optionsEl = container.querySelector('#stroop-options');
            const correctEl = container.querySelector('#correct-count');
            const timerEl = container.querySelector('#timer');
            let current;

            function render() {
                current = next();
                wordEl.textContent = current.word;
                wordEl.style.color = colorMap[current.ink];
                wordEl.classList.toggle('stroop-framed', current.framed);
                wordEl.setAttribute('aria-label', `${current.word}, em tinta ${current.ink.toLowerCase()}${current.framed ? ', com moldura' : ''}`);
                optionsEl.innerHTML = current.options.map((n, i) =>
                    `<button type="button" class="stroop-btn" data-color="${n}"><kbd>${i + 1}</kbd> ${n}</button>`).join('');
            }

            function answer(name) {
                if (timeLeft <= 0 || !name) return;
                if (name === current.answer) {
                    right++;
                    correctEl.textContent = right;
                } else {
                    wrong++;
                    wordEl.classList.remove('flash-wrong');
                    void wordEl.offsetWidth;
                    wordEl.classList.add('flash-wrong');
                }
                render();
            }

            optionsEl.addEventListener('click', (e) => answer(e.target.closest('.stroop-btn')?.dataset.color));
            document.addEventListener('keydown', function keyHandler(e) {
                if (!container.isConnected || timeLeft <= 0) {
                    document.removeEventListener('keydown', keyHandler);
                    return;
                }
                const i = Number(e.key) - 1;
                if (i >= 0 && i < 4) answer(current.options[i]);
            });

            render();
            timerInterval = utils.registerTimer(setInterval(() => {
                timeLeft--;
                timerEl.textContent = `${timeLeft}s`;
                if (timeLeft <= 10) timerEl.classList.add('warning');
                if (timeLeft <= 5) timerEl.classList.remove('warning'), timerEl.classList.add('danger');
                if (timeLeft <= 0) {
                    clearInterval(timerInterval);
                    // Erros descontam: chutar não compensa.
                    const net = Math.max(0, right - wrong);
                    onComplete({
                        score: Math.min(100, Math.round((net / p.expected) * 100)),
                        correct: right,
                        total: right + wrong,
                        time: p.time,
                        detail: `${right} acertos e ${wrong} erros em ${p.time}s`
                    });
                }
            }, 1000));
        }
    },
    {
        id: 'focus-finder',
        name: 'Encontre o Diferente',
        description: 'Ache a única figura diferente no meio das iguais. Quanto mais carga, mais sutil a diferença.',
        category: 'attention',
        icon: '',
        init(container, difficulty, onComplete, opts = {}) {
            const params = oddFinderParams(opts.level || levelForDifficulty(difficulty));
            const totalRounds = params.rounds;
            let round = 0;
            let correctCount = 0;
            let totalTime = 0;
            const startTime = Date.now();
            const ROTATABLE = ['triangle', 'arch', 'star'];

            function generateGrid() {
                const { gridSize, subtlety } = params;
                const totalCells = gridSize * gridSize;
                const oddPosition = Math.floor(Math.random() * totalCells);
                let major, minor;
                if (subtlety === 2) {
                    const shape = ROTATABLE[Math.floor(Math.random() * ROTATABLE.length)];
                    const fill = FILLS[Math.floor(Math.random() * FILLS.length)];
                    major = figure(shape, fill, { size: 36, label: false });
                    minor = figure(shape, fill, { size: 36, rotate: 180, label: false });
                } else if (subtlety === 1) {
                    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
                    const [f1, f2] = utils.shuffleArray(FILLS);
                    major = figure(shape, f1, { size: 36, label: false });
                    minor = figure(shape, f2, { size: 36, label: false });
                } else {
                    const [s1, s2] = utils.shuffleArray(SHAPES);
                    const fill = FILLS[Math.floor(Math.random() * 2)];
                    major = figure(s1, fill, { size: 36, label: false });
                    minor = figure(s2, fill, { size: 36, label: false });
                }
                const cells = Array.from({ length: totalCells }, (_, i) => (i === oddPosition ? minor : major));
                return { cells, oddPosition, gridSize };
            }

            function finish() {
                const totalElapsed = Math.round((Date.now() - startTime) / 1000);
                const avgTime = totalTime / totalRounds;
                const accuracy = correctCount / totalRounds;
                const speed = Math.max(0, Math.min(1, (params.expectedMs * 2 - avgTime) / params.expectedMs));
                const score = Math.round(100 * (accuracy * 0.6 + accuracy * speed * 0.4));
                onComplete({
                    score,
                    correct: correctCount,
                    total: totalRounds,
                    time: totalElapsed,
                    detail: `${correctCount} de ${totalRounds}, ${(avgTime / 1000).toFixed(1)} s por rodada`
                });
            }

            function showRound() {
                if (round >= totalRounds) return finish();
                round++;
                const { cells, oddPosition, gridSize } = generateGrid();
                const roundStart = Date.now();

                container.innerHTML = `
                    <div class="exercise-score-bar">
                        <span>Rodada <span class="score-value">${round}/${totalRounds}</span></span>
                        <span>Acertos <span class="score-value">${correctCount}</span></span>
                    </div>
                    <div class="exercise-area">
                        <div class="focus-grid figure-grid" style="grid-template-columns: repeat(${gridSize}, 1fr);">
                            ${cells.map((svg, i) => `<button type="button" class="focus-cell" data-index="${i}" aria-label="Figura ${i + 1}">${svg}</button>`).join('')}
                        </div>
                    </div>
                `;

                container.querySelector('.focus-grid').addEventListener('click', (e) => {
                    const cell = e.target.closest('.focus-cell');
                    if (!cell || cell.closest('.focus-grid').dataset.done) return;
                    cell.closest('.focus-grid').dataset.done = '1';
                    const idx = parseInt(cell.dataset.index, 10);
                    totalTime += Date.now() - roundStart;
                    if (idx === oddPosition) {
                        cell.classList.add('correct');
                        correctCount++;
                    } else {
                        cell.classList.add('wrong');
                        container.querySelector(`[data-index="${oddPosition}"]`).classList.add('correct');
                    }
                    utils.registerTimer(setTimeout(() => showRound(), 600));
                });
            }

            showRound();
        }
    },
    {
        id: 'schulte-table',
        name: 'Tabela de Schulte',
        description: 'Toque os números em ordem o mais rápido que puder, varrendo a grade com o olhar.',
        category: 'attention',
        icon: '',
        init(container, difficulty, onComplete, opts = {}) {
            const p = schulteParams(opts.level || levelForDifficulty(difficulty));
            const total = p.size * p.size;
            const order = Array.from({ length: total }, (_, i) => p.descending ? total - i : i + 1);
            let step = 0;
            let errors = 0;
            const startTime = Date.now();

            container.innerHTML = `
                <div class="exercise-score-bar">
                    <span>Próximo <span class="score-value" id="next-num">${order[0]}</span></span>
                    <span>Tempo <span class="score-value exercise-timer" id="elapsed">0s</span></span>
                </div>
                <div class="exercise-area">
                    <p class="exercise-prompt">${p.descending ? `De ${total} até 1, em ordem decrescente.` : `De 1 até ${total}, em ordem.`}</p>
                    <div class="schulte-grid" style="grid-template-columns: repeat(${p.size}, 1fr);">
                        ${utils.shuffleArray(order).map(n => `<button type="button" class="schulte-cell" data-num="${n}">${n}</button>`).join('')}
                    </div>
                </div>
            `;

            const nextEl = container.querySelector('#next-num');
            const elapsedEl = container.querySelector('#elapsed');
            let elapsed = 0;
            const timerInterval = utils.registerTimer(setInterval(() => {
                elapsed++;
                elapsedEl.textContent = `${elapsed}s`;
            }, 1000));

            container.querySelector('.schulte-grid').addEventListener('click', (e) => {
                const cell = e.target.closest('.schulte-cell');
                if (!cell || cell.classList.contains('done') || step >= total) return;
                if (Number(cell.dataset.num) !== order[step]) {
                    errors++;
                    cell.classList.add('wrong-flash');
                    utils.registerTimer(setTimeout(() => cell.classList.remove('wrong-flash'), 300));
                    return;
                }
                cell.classList.add('done');
                step++;
                nextEl.textContent = step < total ? order[step] : '·';
                if (step < total) return;

                clearInterval(timerInterval);
                const seconds = (Date.now() - startTime) / 1000;
                const perfect = (total * p.expectedMs) / 1000;
                const worst = perfect * 3;
                const timeScore = 100 * (worst - seconds) / (worst - perfect);
                const score = Math.round(Math.min(100, Math.max(5, timeScore - errors * 3)));
                utils.registerTimer(setTimeout(() => onComplete({
                    score,
                    correct: total,
                    total,
                    time: Math.round(seconds),
                    detail: `${total} números em ${Math.round(seconds)}s, ${errors} ${errors === 1 ? 'toque errado' : 'toques errados'}`
                }), 400));
            });
        }
    }
];
