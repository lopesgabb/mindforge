/**
 * Mentis: exercícios de memória
 * 1. Cartas de Memória (Memory Cards)
 * 2. Sequência de Cores (Simon/Sequence Recall)
 * 3. Memória Numérica (Number Memory)
 */

import * as utils from '../core/utils.js';
import { sequenceStart, numberMemoryParams, spanScore, memoryCardsParams, levelForDifficulty } from '../training/params.js';
import { SHAPES, FILLS, figureFromKey } from '../ui/figures.js';

export const memory = [
    {
        id: 'memory-cards',
        name: 'Cartas de Memória',
        description: 'Vire duas cartas por vez e encontre todos os pares. Lembre onde cada figura apareceu.',
        category: 'memory',
        icon: '🃏',
        init(container, difficulty, onComplete, opts = {}) {
            const params = memoryCardsParams(opts.level || levelForDifficulty(difficulty));
            const totalPairs = params.pairs;
            const config = { cols: params.cols };

            // Nos níveis altos as figuras repetem a forma e mudam só o preenchimento.
            const keys = params.similar
                ? utils.shuffleArray(SHAPES).slice(0, Math.ceil(totalPairs / FILLS.length) + 1)
                    .flatMap(shape => FILLS.map(fill => `${shape}:${fill}`))
                : utils.shuffleArray(SHAPES).flatMap((shape, i) => [`${shape}:${FILLS[i % 2]}`, `${shape}:${FILLS[(i + 1) % 2]}`]);
            const selected = utils.shuffleArray(keys).slice(0, totalPairs);
            let cards = utils.shuffleArray([...selected, ...selected]);

            let flipped = [];
            let matched = 0;
            let moves = 0;
            let locked = false;
            const startTime = Date.now();

            container.innerHTML = `
                <div class="exercise-score-bar">
                    <span>Movimentos: <span class="score-value" id="moves-count">0</span></span>
                    <span>Pares: <span class="score-value" id="pairs-count">0</span>/${totalPairs}</span>
                </div>
                <div class="exercise-area">
                    <div class="memory-grid" id="memory-grid" style="grid-template-columns: repeat(${config.cols}, 1fr);">
                        ${cards.map((key, i) => `
                            <button type="button" class="memory-card" data-index="${i}" data-emoji="${key}" aria-label="Carta ${i + 1}">
                                <span class="memory-card-front" aria-hidden="true"></span>
                                <span class="memory-card-back">${figureFromKey(key, { size: 40 })}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>
            `;

            // Quick peek at cards
            const allCards = container.querySelectorAll('.memory-card');
            allCards.forEach(c => c.classList.add('flipped'));
            utils.registerTimer(setTimeout(() => {
                allCards.forEach(c => c.classList.remove('flipped'));
            }, params.peekMs));

            container.querySelector('#memory-grid').addEventListener('click', (e) => {
                const card = e.target.closest('.memory-card');
                if (!card || locked || card.classList.contains('flipped') || card.classList.contains('matched')) return;

                card.classList.add('flipped');
                flipped.push(card);

                if (flipped.length === 2) {
                    moves++;
                    container.querySelector('#moves-count').textContent = moves;
                    locked = true;

                    const [a, b] = flipped;
                    if (a.dataset.emoji === b.dataset.emoji) {
                        a.classList.add('matched');
                        b.classList.add('matched');
                        matched++;
                        container.querySelector('#pairs-count').textContent = matched;
                        flipped = [];
                        locked = false;

                        if (matched === totalPairs) {
                            const time = Math.round((Date.now() - startTime) / 1000);
                            const perfectMoves = totalPairs;
                            const efficiency = Math.max(0, Math.min(100, Math.round((perfectMoves / moves) * 100)));
                            const timeBonus = Math.max(0, Math.min(100, 100 - (time - totalPairs * 3) * 2));
                            const score = Math.round((efficiency * 0.7) + (timeBonus * 0.3));
                            utils.registerTimer(setTimeout(() => {
                                onComplete({
                                    score: Math.min(100, score),
                                    correct: matched,
                                    total: totalPairs,
                                    time,
                                    detail: `${moves} movimentos em ${time}s`
                                });
                            }, 500));
                        }
                    } else {
                        utils.registerTimer(setTimeout(() => {
                            a.classList.remove('flipped');
                            b.classList.remove('flipped');
                            flipped = [];
                            locked = false;
                        }, 800));
                    }
                }
            });
        }
    },
    {
        id: 'sequence-recall',
        name: 'Sequência de Cores',
        description: 'Repita a sequência que acende. Ela ganha um passo a cada rodada.',
        category: 'memory',
        icon: '🟢',
        init(container, difficulty, onComplete, opts = {}) {
            const colors = ['red', 'blue', 'green', 'yellow'];
            let sequence = [];
            let playerIndex = 0;
            let isPlaying = false;
            let round = 0;
            const startSequenceLength = opts.level ? sequenceStart(opts.level) : difficulty === 1 ? 2 : difficulty === 2 ? 3 : 4;
            const startTime = Date.now();

            container.innerHTML = `
                <div class="exercise-score-bar">
                    <span>Rodada: <span class="score-value" id="seq-round">0</span></span>
                    <span>Sequência: <span class="score-value" id="seq-length">0</span></span>
                </div>
                <div class="exercise-area">
                    <p id="seq-status" style="color: var(--text-secondary); margin-bottom: var(--sp-md);">Observe a sequência...</p>
                    <div class="simon-grid" id="simon-grid">
                        ${colors.map(c => `<div class="simon-btn ${c}" data-color="${c}"></div>`).join('')}
                    </div>
                </div>
            `;

            const grid = container.querySelector('#simon-grid');
            const statusEl = container.querySelector('#seq-status');

            function addToSequence() {
                const next = colors[Math.floor(Math.random() * colors.length)];
                sequence.push(next);
                round++;
                container.querySelector('#seq-round').textContent = round;
                container.querySelector('#seq-length').textContent = sequence.length;
            }

            function playSequence() {
                isPlaying = true;
                statusEl.textContent = 'Observe a sequência...';
                let i = 0;
                const speed = Math.max(300, 600 - (round * 30));

                const interval = utils.registerTimer(setInterval(() => {
                    if (i >= sequence.length) {
                        clearInterval(interval);
                        isPlaying = false;
                        playerIndex = 0;
                        statusEl.textContent = 'Sua vez! Repita a sequência';
                        return;
                    }
                    const btn = grid.querySelector(`.simon-btn.${sequence[i]}`);
                    btn.classList.add('active');
                    utils.registerTimer(setTimeout(() => btn.classList.remove('active'), speed * 0.6));
                    i++;
                }, speed));
            }

            function startRound() {
                addToSequence();
                utils.registerTimer(setTimeout(() => playSequence(), 500));
            }

            grid.addEventListener('click', (e) => {
                const btn = e.target.closest('.simon-btn');
                if (!btn || isPlaying) return;

                const color = btn.dataset.color;
                btn.classList.add('active');
                utils.registerTimer(setTimeout(() => btn.classList.remove('active'), 200));

                if (color === sequence[playerIndex]) {
                    playerIndex++;
                    if (playerIndex === sequence.length) {
                        statusEl.innerHTML = 'Correto! <i class="ph-fill ph-sparkle"></i>';
                        utils.registerTimer(setTimeout(() => startRound(), 1000));
                    }
                } else {
                    // Game over
                    const time = Math.round((Date.now() - startTime) / 1000);
                    const maxExpected = difficulty === 1 ? 6 : difficulty === 2 ? 8 : 10;
                    const roundsPassed = sequence.length - startSequenceLength;
                    const score = opts.level
                        ? spanScore(roundsPassed)
                        : Math.min(100, Math.round((sequence.length / maxExpected) * 100));
                    statusEl.textContent = `Sequência máxima: ${sequence.length - 1}`;

                    utils.registerTimer(setTimeout(() => {
                        onComplete({
                            score,
                            correct: sequence.length - 1,
                            total: maxExpected,
                            time,
                            detail: `Sequência máxima: ${sequence.length - 1}`
                        });
                    }, 800));
                }
            });

            // Init first round
            for (let i = 0; i < startSequenceLength; i++) {
                addToSequence();
            }
            utils.registerTimer(setTimeout(() => playSequence(), 800));
            round = 1;
            container.querySelector('#seq-round').textContent = round;
        }
    },
    {
        id: 'number-memory',
        name: 'Memória Numérica',
        description: 'Guarde o número que aparece e digite-o de volta. Cada acerto traz um dígito a mais.',
        category: 'memory',
        icon: '🔢',
        init(container, difficulty, onComplete, opts = {}) {
            const levelParams = opts.level ? numberMemoryParams(opts.level) : null;
            let digits = levelParams ? levelParams.startDigits : difficulty === 1 ? 3 : difficulty === 2 ? 4 : 5;
            const firstDigits = digits;
            let round = 0;
            let maxRound = 0;
            const startTime = Date.now();
            const showTime = levelParams ? levelParams.showTime : difficulty === 1 ? 3000 : difficulty === 2 ? 2500 : 2000;

            function generateNumber(len) {
                let num = '';
                for (let i = 0; i < len; i++) {
                    num += Math.floor(Math.random() * 10);
                }
                return num;
            }

            function showNumber() {
                round++;
                const number = generateNumber(digits);

                container.innerHTML = `
                    <div class="exercise-score-bar">
                        <span>Rodada: <span class="score-value">${round}</span></span>
                        <span>Dígitos: <span class="score-value">${digits}</span></span>
                    </div>
                    <div class="exercise-area">
                        <p style="color: var(--text-secondary); margin-bottom: var(--sp-lg);">Memorize este número:</p>
                        <div class="number-display" id="number-show">${number}</div>
                        <div class="progress-bar" style="width: 200px; margin-top: var(--sp-lg);">
                            <div class="progress-fill" id="timer-bar" style="width: 100%;"></div>
                        </div>
                    </div>
                `;

                // Animate timer bar
                const bar = container.querySelector('#timer-bar');
                utils.registerTimer(setTimeout(() => {
                    bar.style.transition = `width ${showTime}ms linear`;
                    bar.style.width = '0%';
                }, 50));

                utils.registerTimer(setTimeout(() => askNumber(number), showTime));
            }

            function askNumber(correctNumber) {
                container.innerHTML = `
                    <div class="exercise-score-bar">
                        <span>Rodada: <span class="score-value">${round}</span></span>
                        <span>Dígitos: <span class="score-value">${digits}</span></span>
                    </div>
                    <div class="exercise-area">
                        <p style="color: var(--text-secondary); margin-bottom: var(--sp-lg);">Qual era o número?</p>
                        <input type="number" class="math-input" id="number-input" style="width: ${Math.max(120, digits * 30)}px;" autofocus>
                        <button class="btn btn-primary" id="number-submit" style="margin-top: var(--sp-lg);">Confirmar</button>
                    </div>
                `;

                const input = container.querySelector('#number-input');
                const submitBtn = container.querySelector('#number-submit');
                input.focus();

                function check() {
                    const answer = input.value.trim();
                    if (answer === correctNumber) {
                        maxRound = round;
                        digits++;
                        utils.registerTimer(setTimeout(() => showNumber(), 500));
                    } else {
                        // Game over
                        const time = Math.round((Date.now() - startTime) / 1000);
                        const startDigits = firstDigits;
                        const maxExpectedDigits = startDigits + 4;
                        // Maior número lembrado certo (0 se errou o primeiro)
                        const digitReached = maxRound > 0 ? startDigits + maxRound - 1 : 0;
                        const score = opts.level
                            ? spanScore(maxRound)
                            : Math.min(100, Math.round((maxRound / (maxExpectedDigits - startDigits)) * 100));

                        utils.registerTimer(setTimeout(() => {
                            onComplete({
                                score: Math.max(0, score),
                                correct: maxRound,
                                total: maxExpectedDigits - startDigits,
                                time,
                                detail: digitReached > 0 ? `Máximo: ${digitReached} dígitos` : 'Nenhum número completo'
                            });
                        }, 500));
                    }
                }

                submitBtn.addEventListener('click', check);
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') check();
                });
            }

            showNumber();
        }
    }
];
