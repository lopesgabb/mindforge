import * as utils from '../core/utils.js';
import { oddFinderParams, levelForDifficulty } from '../training/params.js';
import { SHAPES, FILLS, figure } from '../ui/figures.js';
/**
 * MindForge - Attention Exercises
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
        icon: '🎨',
        init(container, difficulty, onComplete) {
            const timeLimit = difficulty === 1 ? 45 : difficulty === 2 ? 40 : 35;
            let timeLeft = timeLimit;
            let correctCount = 0;
            let totalCount = 0;
            let timerInterval = null;

            const colorMap = {
                // Tons que leem bem sobre a pedra clara (amarelo some no fundo claro, por isso PRETO)
                'VERMELHO': '#B42318',
                'AZUL': '#1D4F91',
                'VERDE': '#1E6B37',
                'PRETO': '#1A1816',
                'ROXO': '#5E3A8C',
                'LARANJA': '#C2410C'
            };

            const colorNames = Object.keys(colorMap);
            const colorValues = Object.values(colorMap);

            function generateStroop() {
                const wordIdx = Math.floor(Math.random() * colorNames.length);
                let colorIdx = Math.floor(Math.random() * colorNames.length);
                // For harder difficulty, always mismatch
                if (difficulty >= 2) {
                    while (colorIdx === wordIdx) colorIdx = Math.floor(Math.random() * colorNames.length);
                }
                return {
                    word: colorNames[wordIdx],
                    displayColor: colorValues[colorIdx],
                    correctAnswer: colorNames[colorIdx]
                };
            }

            function renderStroop() {
                const stroop = generateStroop();
                const wordEl = container.querySelector('#stroop-word');
                if (wordEl) {
                    wordEl.textContent = stroop.word;
                    wordEl.style.color = stroop.displayColor;
                    wordEl.style.animation = 'none';
                    wordEl.offsetHeight;
                    wordEl.style.animation = 'popIn 0.2s ease';
                }

                // Generate 4 options (always include correct answer)
                const optionNames = new Set([stroop.correctAnswer]);
                while (optionNames.size < 4) {
                    optionNames.add(colorNames[Math.floor(Math.random() * colorNames.length)]);
                }
                const options = utils.shuffleArray([...optionNames]);

                const optionsEl = container.querySelector('#stroop-options');
                optionsEl.innerHTML = options.map(name => `
                    <button class="stroop-btn" data-color="${name}" style="border-color: ${colorMap[name]}; color: ${colorMap[name]};">
                        ${name}
                    </button>
                `).join('');

                return stroop;
            }

            let currentStroop = null;

            container.innerHTML = `
                <div class="exercise-score-bar">
                    <span><i class="ph ph-timer"></i> <span class="score-value exercise-timer" id="timer">${timeLeft}s</span></span>
                    <span>Acertos: <span class="score-value" id="correct-count">0</span></span>
                </div>
                <div class="exercise-area">
                    <p style="color: var(--text-secondary); margin-bottom: var(--sp-sm); font-size: var(--fs-sm);">Qual é a COR da tinta?</p>
                    <div class="stroop-word" id="stroop-word"></div>
                    <div class="stroop-options" id="stroop-options"></div>
                </div>
            `;

            currentStroop = renderStroop();
            // Set the initial stroop
            const wordEl = container.querySelector('#stroop-word');
            wordEl.textContent = currentStroop.word;
            wordEl.style.color = currentStroop.displayColor;

            const correctEl = container.querySelector('#correct-count');
            const timerEl = container.querySelector('#timer');

            container.querySelector('#stroop-options').addEventListener('click', (e) => {
                const btn = e.target.closest('.stroop-btn');
                if (!btn) return;
                totalCount++;
                if (btn.dataset.color === currentStroop.correctAnswer) {
                    correctCount++;
                    correctEl.textContent = correctCount;
                }
                currentStroop = renderStroop();
                wordEl.textContent = currentStroop.word;
                wordEl.style.color = currentStroop.displayColor;
            });

            timerInterval = utils.registerTimer(setInterval(() => {
                timeLeft--;
                timerEl.textContent = `${timeLeft}s`;
                if (timeLeft <= 10) timerEl.classList.add('warning');
                if (timeLeft <= 5) timerEl.classList.remove('warning'), timerEl.classList.add('danger');
                if (timeLeft <= 0) {
                    clearInterval(timerInterval);
                    const expected = difficulty === 1 ? 15 : difficulty === 2 ? 18 : 20;
                    const score = Math.min(100, Math.round((correctCount / expected) * 100));
                    onComplete({
                        score,
                        correct: correctCount,
                        total: totalCount,
                        time: timeLimit,
                        detail: `${correctCount} acertos em ${timeLimit}s`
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
        description: 'Toque os números de 1 a 25 em ordem, com o olhar fixo no centro.',
        category: 'attention',
        icon: '🔢',
        init(container, difficulty, onComplete) {
            const gridSize = difficulty === 1 ? 4 : 5; // 4x4=16 or 5x5=25
            const totalNumbers = gridSize * gridSize;
            const numbers = Array.from({ length: totalNumbers }, (_, i) => i + 1);
            const shuffled = utils.shuffleArray(numbers);
            let nextNumber = 1;
            const startTime = Date.now();

            container.innerHTML = `
                <div class="exercise-score-bar">
                    <span>Próximo: <span class="score-value" id="next-num">1</span></span>
                    <span><i class="ph ph-timer"></i> <span class="score-value exercise-timer" id="elapsed">0s</span></span>
                </div>
                <div class="exercise-area">
                    <p style="color: var(--text-secondary); margin-bottom: var(--sp-md);">Clique nos números em ordem: 1, 2, 3...</p>
                    <div class="schulte-grid" style="grid-template-columns: repeat(${gridSize}, 1fr);">
                        ${shuffled.map(n => `
                            <div class="schulte-cell" data-num="${n}">${n}</div>
                        `).join('')}
                    </div>
                </div>
            `;

            const nextEl = container.querySelector('#next-num');
            const elapsedEl = container.querySelector('#elapsed');
            let elapsed = 0;

            const timerInterval = utils.registerTimer(setInterval(() => {
                elapsed++;
                elapsedEl.textContent = `${elapsed}s`;
                if (elapsed > 30) elapsedEl.classList.add('warning');
                if (elapsed > 60) elapsedEl.classList.remove('warning'), elapsedEl.classList.add('danger');
            }, 1000));

            container.querySelector('.schulte-grid').addEventListener('click', (e) => {
                const cell = e.target.closest('.schulte-cell');
                if (!cell || cell.classList.contains('done')) return;

                const num = parseInt(cell.dataset.num);
                if (num === nextNumber) {
                    cell.classList.add('done');
                    nextNumber++;
                    nextEl.textContent = nextNumber <= totalNumbers ? nextNumber : '✓';

                    if (nextNumber > totalNumbers) {
                        clearInterval(timerInterval);
                        const totalTime = Math.round((Date.now() - startTime) / 1000);
                        // Score based on time: Difficulty 1(4x4): 30s=100, 90s=0. Difficulty 2+(5x5): 45s=100, 120s=0
                        const perfectTime = gridSize === 4 ? 20 : 35;
                        const worstTime = gridSize === 4 ? 90 : 120;
                        const score = Math.min(100, Math.max(0, Math.round(((worstTime - totalTime) / (worstTime - perfectTime)) * 100)));

                        utils.registerTimer(setTimeout(() => {
                            onComplete({
                                score: Math.max(10, score),
                                correct: totalNumbers,
                                total: totalNumbers,
                                time: totalTime,
                                detail: `Completou em ${totalTime}s`
                            });
                        }, 500));
                    }
                } else {
                    cell.classList.add('wrong-flash');
                    utils.registerTimer(setTimeout(() => cell.classList.remove('wrong-flash'), 300));
                }
            });
        }
    }
];
