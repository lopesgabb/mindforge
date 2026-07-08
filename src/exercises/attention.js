import * as utils from '../core/utils.js';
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
        description: 'A palavra diz uma cor, mas está pintada de outra. Selecione a COR da tinta, não a palavra!',
        category: 'attention',
        icon: '🎨',
        init(container, difficulty, onComplete) {
            const timeLimit = difficulty === 1 ? 45 : difficulty === 2 ? 40 : 35;
            let timeLeft = timeLimit;
            let correctCount = 0;
            let totalCount = 0;
            let timerInterval = null;

            const colorMap = {
                'VERMELHO': '#ef4444',
                'AZUL': '#3b82f6',
                'VERDE': '#22c55e',
                'AMARELO': '#eab308',
                'ROXO': '#8b5cf6',
                'LARANJA': '#f97316'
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
                    <button class="stroop-btn" data-color="${name}" style="background: ${colorMap[name]}22; border-color: ${colorMap[name]}44; color: ${colorMap[name]};">
                        ${name}
                    </button>
                `).join('');

                return stroop;
            }

            let currentStroop = null;

            container.innerHTML = `
                <div class="exercise-score-bar">
                    <span><i class="ph ph-stopwatch"></i> <span class="score-value exercise-timer" id="timer">${timeLeft}s</span></span>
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
        description: 'Encontre o emoji diferente escondido entre os iguais o mais rápido possível!',
        category: 'attention',
        icon: '<i class="ph ph-magnifying-glass"></i>',
        init(container, difficulty, onComplete) {
            const totalRounds = difficulty === 1 ? 6 : difficulty === 2 ? 8 : 10;
            let round = 0;
            let correctCount = 0;
            let totalTime = 0;
            const startTime = Date.now();

            const emojiPairs = [
                ['😀', '😃'], ['🔵', '🟣'], ['🟢', '🟡'],
                ['🐱', '🐶'], ['🌺', '🌸'], ['⬛', '<i class="ph ph-circle"></i>'],
                ['🔴', '🟠'], ['👆', '<i class="ph ph-hand-pointing-down"></i>'], ['<i class="ph-fill ph-star"></i>', '🌟'],
                ['🍎', '🍏'], ['🐻', '🐼'], ['<i class="ph ph-music-note"></i>', '🎶']
            ];

            function generateGrid() {
                const gridSize = difficulty === 1 ? 4 : difficulty === 2 ? 5 : 6;
                const totalCells = gridSize * gridSize;
                const pair = emojiPairs[Math.floor(Math.random() * emojiPairs.length)];
                const majorIdx = Math.floor(Math.random() * 2);
                const major = pair[majorIdx];
                const minor = pair[1 - majorIdx];
                const oddPosition = Math.floor(Math.random() * totalCells);

                const cells = Array.from({ length: totalCells }, (_, i) =>
                    i === oddPosition ? minor : major
                );

                return { cells, oddPosition, gridSize };
            }

            function showRound() {
                if (round >= totalRounds) {
                    const totalElapsed = Math.round((Date.now() - startTime) / 1000);
                    const avgTime = Math.round(totalTime / totalRounds);
                    const expected = difficulty === 1 ? 4000 : difficulty === 2 ? 3000 : 2000;
                    const score = Math.min(100, Math.max(0, Math.round(((expected * 2 - avgTime) / (expected * 2)) * 100)));
                    return onComplete({
                        score: Math.max(10, score),
                        correct: correctCount,
                        total: totalRounds,
                        time: totalElapsed,
                        detail: `Tempo médio: ${(avgTime / 1000).toFixed(1)}s por rodada`
                    });
                }

                round++;
                const { cells, oddPosition, gridSize } = generateGrid();
                const roundStart = Date.now();

                container.innerHTML = `
                    <div class="exercise-score-bar">
                        <span>Rodada: <span class="score-value">${round}/${totalRounds}</span></span>
                        <span>Acertos: <span class="score-value">${correctCount}</span></span>
                    </div>
                    <div class="exercise-area">
                        <p style="color: var(--text-secondary); margin-bottom: var(--sp-md);">Encontre o diferente!</p>
                        <div class="focus-grid" style="grid-template-columns: repeat(${gridSize}, 1fr);">
                            ${cells.map((emoji, i) => `
                                <div class="focus-cell" data-index="${i}">${emoji}</div>
                            `).join('')}
                        </div>
                    </div>
                `;

                container.querySelector('.focus-grid').addEventListener('click', (e) => {
                    const cell = e.target.closest('.focus-cell');
                    if (!cell) return;
                    const idx = parseInt(cell.dataset.index);
                    const elapsed = Date.now() - roundStart;
                    totalTime += elapsed;

                    if (idx === oddPosition) {
                        cell.classList.add('correct');
                        correctCount++;
                    } else {
                        cell.classList.add('wrong');
                        const correctCell = container.querySelector(`[data-index="${oddPosition}"]`);
                        correctCell.classList.add('correct');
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
        description: 'Clique nos números de 1 a 25 na ordem correta o mais rápido possível!',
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
                    <span><i class="ph ph-stopwatch"></i> <span class="score-value exercise-timer" id="elapsed">0s</span></span>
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
