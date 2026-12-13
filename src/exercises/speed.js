import * as utils from '../core/utils.js';
import { quickMatchParams, levelForDifficulty } from '../training/params.js';
/**
 * Mentis: exercícios de velocidade
 * 1. Matemática Rápida (Speed Math)
 * 2. Comparação Rápida (Quick Match)
 * 3. Tempo de Reação (Reaction Time)
 */

export const speed = [
    {
        id: 'speed-math',
        name: 'Matemática Rápida',
        description: 'Resolva o máximo de contas em 60 segundos, sem papel.',
        category: 'speed',
        icon: '🧮',
        init(container, difficulty, onComplete) {
            const timeLimit = 60;
            let timeLeft = timeLimit;
            let correctCount = 0;
            let totalCount = 0;
            let timerInterval = null;
            const startTime = Date.now();

            function generateProblem() {
                let a, b, op, answer;
                if (difficulty === 1) {
                    op = ['+', '-'][Math.floor(Math.random() * 2)];
                    a = Math.floor(Math.random() * 20) + 1;
                    b = Math.floor(Math.random() * 15) + 1;
                    if (op === '-' && b > a) [a, b] = [b, a];
                    answer = op === '+' ? a + b : a - b;
                } else if (difficulty === 2) {
                    op = ['+', '-', '×'][Math.floor(Math.random() * 3)];
                    a = Math.floor(Math.random() * 50) + 5;
                    b = Math.floor(Math.random() * 20) + 2;
                    if (op === '×') { a = Math.floor(Math.random() * 12) + 2; b = Math.floor(Math.random() * 12) + 2; }
                    if (op === '-' && b > a) [a, b] = [b, a];
                    answer = op === '+' ? a + b : op === '-' ? a - b : a * b;
                } else {
                    op = ['+', '-', '×', '÷'][Math.floor(Math.random() * 4)];
                    a = Math.floor(Math.random() * 80) + 10;
                    b = Math.floor(Math.random() * 30) + 2;
                    if (op === '×') { a = Math.floor(Math.random() * 15) + 2; b = Math.floor(Math.random() * 15) + 2; }
                    if (op === '÷') { b = Math.floor(Math.random() * 10) + 2; a = b * (Math.floor(Math.random() * 12) + 1); }
                    if (op === '-' && b > a) [a, b] = [b, a];
                    answer = op === '+' ? a + b : op === '-' ? a - b : op === '×' ? a * b : a / b;
                }
                return { text: `${a} ${op} ${b}`, answer: Math.round(answer) };
            }

            function renderProblem() {
                const problem = generateProblem();

                const problemEl = container.querySelector('#math-problem');
                const inputEl = container.querySelector('#math-answer');
                if (problemEl) {
                    problemEl.textContent = problem.text;
                    problemEl.style.animation = 'none';
                    problemEl.offsetHeight; // trigger reflow
                    problemEl.style.animation = 'fadeIn 0.2s ease';
                    inputEl.value = '';
                    inputEl.focus();
                }

                return problem;
            }

            let currentProblem = null;

            container.innerHTML = `
                <div class="exercise-score-bar">
                    <span><i class="ph ph-timer"></i> <span class="score-value exercise-timer" id="timer">${timeLeft}s</span></span>
                    <span>Acertos: <span class="score-value" id="correct-count">0</span></span>
                </div>
                <div class="exercise-area">
                    <div class="math-problem" id="math-problem"></div>
                    <input type="number" class="math-input" id="math-answer" autofocus inputmode="numeric">
                    <p style="color: var(--text-muted); font-size: var(--fs-xs); margin-top: var(--sp-md);">Pressione Enter para confirmar</p>
                </div>
            `;

            const timerEl = container.querySelector('#timer');
            const correctEl = container.querySelector('#correct-count');
            const inputEl = container.querySelector('#math-answer');

            currentProblem = generateProblem();
            container.querySelector('#math-problem').textContent = currentProblem.text;
            inputEl.focus();

            inputEl.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    const val = parseInt(inputEl.value);
                    totalCount++;
                    if (val === currentProblem.answer) {
                        correctCount++;
                        correctEl.textContent = correctCount;
                    }
                    currentProblem = renderProblem();
                }
            });

            timerInterval = utils.registerTimer(setInterval(() => {
                timeLeft--;
                timerEl.textContent = `${timeLeft}s`;
                if (timeLeft <= 10) timerEl.classList.add('warning');
                if (timeLeft <= 5) timerEl.classList.remove('warning'), timerEl.classList.add('danger');
                if (timeLeft <= 0) {
                    clearInterval(timerInterval);
                    const expectedCorrect = difficulty === 1 ? 15 : difficulty === 2 ? 12 : 10;
                    const score = Math.min(100, Math.round((correctCount / expectedCorrect) * 100));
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
        id: 'quick-match',
        name: 'Comparação Rápida',
        description: 'Duas sequências aparecem. Decida, rápido e sem errar, se são idênticas.',
        category: 'speed',
        icon: '',
        init(container, difficulty, onComplete, opts = {}) {
            const params = quickMatchParams(opts.level || levelForDifficulty(difficulty));
            const timeLimit = params.time;
            let timeLeft = timeLimit;
            let correctCount = 0;
            let wrongCount = 0;
            let timerInterval = null;
            // Sem letras que se confundem no traço (I/1, O/0)
            const ALPHABET = 'ABCDEFGHJKLMNPRSTVXZ23456789';
            const pick = () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)];

            function generatePair() {
                const a = Array.from({ length: params.length }, pick);
                const isSame = Math.random() < 0.5;
                const b = [...a];
                if (!isSame) {
                    const i = Math.floor(Math.random() * a.length);
                    const swap = (params.swapOnly || Math.random() < 0.4) && a.length > 1;
                    if (swap) {
                        const j = i === a.length - 1 ? i - 1 : i + 1;
                        if (b[i] === b[j]) b[j] = ALPHABET[(ALPHABET.indexOf(b[j]) + 1) % ALPHABET.length];
                        else [b[i], b[j]] = [b[j], b[i]];
                    } else {
                        let c = pick();
                        while (c === a[i]) c = pick();
                        b[i] = c;
                    }
                }
                return { a: a.join(''), b: b.join(''), isSame };
            }

            let currentPair = null;

            function renderPair() {
                currentPair = generatePair();
                const display = container.querySelector('#match-display');
                if (display) {
                    display.innerHTML = `
                        <div class="match-item match-string">${currentPair.a}</div>
                        <div class="match-item match-string">${currentPair.b}</div>
                    `;
                }
            }

            container.innerHTML = `
                <div class="exercise-score-bar">
                    <span>Tempo <span class="score-value exercise-timer" id="timer">${timeLeft}s</span></span>
                    <span>Acertos <span class="score-value" id="correct-count">0</span></span>
                </div>
                <div class="exercise-area">
                    <div class="match-display match-stack" id="match-display" aria-live="polite"></div>
                    <div class="match-buttons">
                        <button class="btn btn-secondary btn-lg" id="btn-same">Iguais</button>
                        <button class="btn btn-secondary btn-lg" id="btn-diff">Diferentes</button>
                    </div>
                    <p class="exercise-hint">No teclado: ← iguais, → diferentes</p>
                </div>
            `;

            renderPair();

            const correctEl = container.querySelector('#correct-count');
            const timerEl = container.querySelector('#timer');

            function checkAnswer(playerSays) {
                if (timeLeft <= 0) return;
                if (playerSays === currentPair.isSame) {
                    correctCount++;
                    correctEl.textContent = correctCount;
                } else {
                    wrongCount++;
                    const display = container.querySelector('#match-display');
                    display.classList.remove('flash-wrong');
                    void display.offsetWidth;
                    display.classList.add('flash-wrong');
                }
                renderPair();
            }

            container.querySelector('#btn-same').addEventListener('click', () => checkAnswer(true));
            container.querySelector('#btn-diff').addEventListener('click', () => checkAnswer(false));

            document.addEventListener('keydown', function keyHandler(e) {
                if (!container.isConnected || timeLeft <= 0) {
                    document.removeEventListener('keydown', keyHandler);
                    return;
                }
                if (e.key === 'ArrowLeft') checkAnswer(true);
                if (e.key === 'ArrowRight') checkAnswer(false);
            });

            timerInterval = utils.registerTimer(setInterval(() => {
                timeLeft--;
                timerEl.textContent = `${timeLeft}s`;
                if (timeLeft <= 10) timerEl.classList.add('warning');
                if (timeLeft <= 0) {
                    clearInterval(timerInterval);
                    // Chutar não compensa: cada erro desconta um acerto.
                    const expected = timeLimit / (0.8 + 0.25 * params.length);
                    const score = Math.max(0, Math.min(100, Math.round(((correctCount - wrongCount) / expected) * 100)));
                    onComplete({
                        score,
                        correct: correctCount,
                        total: correctCount + wrongCount,
                        time: timeLimit,
                        detail: `${correctCount} acertos e ${wrongCount} erros em ${timeLimit} s`
                    });
                }
            }, 1000));
        }
    },
    {
        id: 'reaction-time',
        name: 'Tempo de Reação',
        description: 'Toque assim que o sinal mudar. Tocar antes conta como erro.',
        category: 'speed',
        icon: '<i class="ph ph-target"></i>',
        init(container, difficulty, onComplete) {
            const startTime = Date.now();
            const totalRounds = 5;
            let round = 0;
            let results = [];
            let waitTimeout = null;
            let startTimestamp = null;
            let state = 'waiting'; // waiting, ready, go, result, too-early

            function startRound() {
                round++;
                state = 'ready';
                const area = container.querySelector('#reaction-area');
                const info = container.querySelector('#round-info');
                info.textContent = `Rodada ${round} de ${totalRounds}`;

                area.className = 'reaction-area ready';
                area.textContent = 'Espere o verde...';

                const delay = 1500 + Math.random() * 3500;
                waitTimeout = utils.registerTimer(setTimeout(() => {
                    state = 'go';
                    area.className = 'reaction-area go';
                    area.textContent = 'CLIQUE AGORA!';
                    startTimestamp = performance.now();
                }, delay));
            }

            function handleClick() {
                const area = container.querySelector('#reaction-area');

                if (state === 'ready') {
                    // Too early
                    clearTimeout(waitTimeout);
                    state = 'too-early';
                    area.className = 'reaction-area too-early';
                    area.textContent = 'Cedo demais.\nToque para tentar de novo';
                    round--;
                    return;
                }

                if (state === 'too-early') {
                    startRound();
                    return;
                }

                if (state === 'go') {
                    const reactionTime = Math.round(performance.now() - startTimestamp);
                    results.push(reactionTime);
                    state = 'result';

                    area.className = 'reaction-area result';
                    area.innerHTML = `<div>${reactionTime}ms</div>`;

                    if (round >= totalRounds) {
                        utils.registerTimer(setTimeout(() => finishGame(), 800));
                    } else {
                        utils.registerTimer(setTimeout(() => startRound(), 1200));
                    }
                }

                if (state === 'waiting') {
                    startRound();
                }
            }

            function finishGame() {
                const avg = Math.round(results.reduce((a, b) => a + b, 0) / results.length);
                const best = Math.min(...results);
                // Score: 350ms = 0, 150ms = 100 (for average)
                const targetFast = difficulty === 1 ? 350 : difficulty === 2 ? 300 : 250;
                const targetSlow = difficulty === 1 ? 600 : difficulty === 2 ? 500 : 400;
                const score = Math.min(100, Math.max(0, Math.round(((targetSlow - avg) / (targetSlow - targetFast)) * 100)));

                onComplete({
                    score,
                    correct: results.length,
                    total: totalRounds,
                    time: Math.round((Date.now() - startTime) / 1000),
                    detail: `Média: ${avg}ms | Melhor: ${best}ms`
                });
            }

            container.innerHTML = `
                <div class="round-info" id="round-info">Clique para começar</div>
                <div class="exercise-area">
                    <div class="reaction-area waiting" id="reaction-area">
                        Toque para começar
                    </div>
                    <div style="margin-top: var(--sp-md);">
                        ${results.map((r, i) => `<span style="color:var(--text-muted);font-size:var(--fs-sm);">R${i + 1}: ${r}ms </span>`).join('')}
                    </div>
                </div>
            `;

            container.querySelector('#reaction-area').addEventListener('click', handleClick);
        }
    }
];
