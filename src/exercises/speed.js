import * as utils from '../core/utils.js';
import { quickMatchParams, speedMathParams, reactionParams, levelForDifficulty } from '../training/params.js';
import { figure } from '../ui/figures.js';
/**
 * Mentis: exercícios de velocidade
 * 1. Cálculo Rápido
 * 2. Comparação Rápida (Quick Match)
 * 3. Reação e Freio (Go/No-Go)
 */

export const speed = [
    {
        id: 'speed-math',
        name: 'Cálculo Rápido',
        description: 'Resolva o máximo de contas de cabeça em 60 segundos.',
        category: 'speed',
        icon: '',
        init(container, difficulty, onComplete, opts = {}) {
            const p = speedMathParams(opts.level || levelForDifficulty(difficulty));
            let timeLeft = p.time;
            let right = 0;
            let wrong = 0;
            const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

            function problem() {
                const kinds = { 1: ['+', '-'], 2: ['+', '-', '×'], 3: ['+', '-', '×', '÷', 'chain'] }[p.tier];
                const op = kinds[rnd(0, kinds.length - 1)];
                if (op === 'chain') {
                    const a = rnd(10, 40), b = rnd(2, 20), c = rnd(2, 15);
                    return { text: `${a} + ${b} − ${c}`, answer: a + b - c };
                }
                if (op === '×') {
                    const max = p.tier === 2 ? 9 : 15;
                    const a = rnd(2, max), b = rnd(2, p.tier === 2 ? 9 : 12);
                    return { text: `${a} × ${b}`, answer: a * b };
                }
                if (op === '÷') {
                    const b = rnd(2, 12), q = rnd(2, 12);
                    return { text: `${b * q} ÷ ${b}`, answer: q };
                }
                const [lo, hi] = { 1: [1, 20], 2: [10, 99], 3: [25, 199] }[p.tier];
                let a = rnd(lo, hi), b = rnd(lo, Math.min(hi, p.tier === 1 ? 15 : hi));
                if (op === '-' && b > a) [a, b] = [b, a];
                return { text: `${a} ${op === '-' ? '−' : '+'} ${b}`, answer: op === '-' ? a - b : a + b };
            }

            container.innerHTML = `
                <div class="exercise-score-bar">
                    <span>Tempo <span class="score-value exercise-timer" id="timer">${timeLeft}s</span></span>
                    <span>Acertos <span class="score-value" id="correct-count">0</span></span>
                </div>
                <div class="exercise-area">
                    <div class="math-problem" id="math-problem" aria-live="polite"></div>
                    <form class="math-form" id="math-form" autocomplete="off">
                        <label class="sr-only" for="math-answer">Resultado</label>
                        <input type="text" class="math-input" id="math-answer" inputmode="numeric" pattern="[0-9]*" maxlength="4">
                        <button type="submit" class="btn btn-secondary">OK</button>
                    </form>
                    <p class="exercise-hint">A resposta passa sozinha quando tem o número certo de algarismos.</p>
                </div>
            `;

            const timerEl = container.querySelector('#timer');
            const correctEl = container.querySelector('#correct-count');
            const problemEl = container.querySelector('#math-problem');
            const inputEl = container.querySelector('#math-answer');
            const area = container.querySelector('.exercise-area');
            let current;

            function nextProblem() {
                current = problem();
                problemEl.textContent = current.text;
                inputEl.value = '';
                inputEl.focus();
            }

            function submit() {
                if (timeLeft <= 0 || inputEl.value === '') return;
                if (Number(inputEl.value) === current.answer) {
                    right++;
                    correctEl.textContent = right;
                } else {
                    wrong++;
                    area.classList.remove('flash-wrong');
                    void area.offsetWidth;
                    area.classList.add('flash-wrong');
                }
                nextProblem();
            }

            inputEl.addEventListener('input', () => {
                inputEl.value = inputEl.value.replace(/\D/g, '');
                if (inputEl.value.length >= String(current.answer).length) submit();
            });
            container.querySelector('#math-form').addEventListener('submit', (e) => {
                e.preventDefault();
                submit();
            });

            nextProblem();
            const timerInterval = utils.registerTimer(setInterval(() => {
                timeLeft--;
                timerEl.textContent = `${timeLeft}s`;
                if (timeLeft <= 10) timerEl.classList.add('warning');
                if (timeLeft <= 5) timerEl.classList.remove('warning'), timerEl.classList.add('danger');
                if (timeLeft <= 0) {
                    clearInterval(timerInterval);
                    inputEl.disabled = true;
                    const net = Math.max(0, right - wrong);
                    onComplete({
                        score: Math.min(100, Math.round((net / p.expected) * 100)),
                        correct: right,
                        total: right + wrong,
                        time: p.time,
                        detail: `${right} contas certas e ${wrong} erradas em ${p.time}s`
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
        name: 'Reação e Freio',
        description: 'Toque assim que o círculo aparecer. Nas cargas mais altas, segure o dedo quando vier outra figura.',
        category: 'speed',
        icon: '',
        init(container, difficulty, onComplete, opts = {}) {
            const p = reactionParams(opts.level || levelForDifficulty(difficulty));
            const startTime = Date.now();
            // Ordem das rodadas sorteada com a proporção exata de "não toque".
            const nogoCount = p.nogo ? Math.round(p.trials * p.nogoRate) : 0;
            const plan = utils.shuffleArray([...Array(p.trials - nogoCount).fill('go'), ...Array(nogoCount).fill('nogo')]);
            let i = -1;
            let state = 'idle'; // idle, wait, go, nogo, between
            let shownAt = 0;
            const rts = [];
            let hits = 0, misses = 0, falseAlarms = 0, rejections = 0, early = 0;

            container.innerHTML = `
                <div class="exercise-score-bar">
                    <span>Rodada <span class="score-value" id="rt-round">0/${p.trials}</span></span>
                    <span>Última <span class="score-value" id="rt-last">·</span></span>
                </div>
                <div class="exercise-area">
                    ${p.nogo ? `<p class="exercise-hint rt-legend">Toque: ${figure('circle', 'solid', { size: 18, label: false })} &nbsp; Não toque: ${figure(p.nogo[0], p.nogo[1], { size: 18, label: false })}</p>` : ''}
                    <button type="button" class="reaction-area" id="reaction-area" aria-live="polite">
                        <span class="rt-text">Toque para começar</span>
                    </button>
                    <p class="exercise-hint">A barra de espaço também vale.</p>
                </div>
            `;
            const area = container.querySelector('#reaction-area');
            const roundEl = container.querySelector('#rt-round');
            const lastEl = container.querySelector('#rt-last');
            let timer = null;

            const show = (html, cls) => {
                area.className = `reaction-area ${cls || ''}`;
                area.innerHTML = html;
            };

            function nextTrial() {
                i++;
                if (i >= p.trials) return finish();
                roundEl.textContent = `${i + 1}/${p.trials}`;
                state = 'wait';
                show('<span class="ufov-fix">+</span>', 'wait');
                timer = utils.registerTimer(setTimeout(present, 900 + Math.random() * 1600));
            }

            function present() {
                const kind = plan[i];
                state = kind;
                shownAt = performance.now();
                const fig = kind === 'go' ? figure('circle', 'solid', { size: 120, label: false }) : figure(p.nogo[0], p.nogo[1], { size: 120, label: false });
                show(fig, 'stim');
                timer = utils.registerTimer(setTimeout(() => {
                    if (state === 'go') { misses++; lastEl.textContent = 'perdeu'; }
                    if (state === 'nogo') { rejections++; lastEl.textContent = 'freou'; }
                    between();
                }, p.windowMs));
            }

            function between() {
                state = 'between';
                show('', 'wait');
                timer = utils.registerTimer(setTimeout(nextTrial, 350));
            }

            function press() {
                if (state === 'idle') return nextTrial();
                if (state === 'wait') {
                    clearTimeout(timer);
                    early++;
                    lastEl.textContent = 'cedo';
                    state = 'between';
                    show('<span class="rt-text">Cedo demais</span>', 'early');
                    i--; // repete a rodada
                    timer = utils.registerTimer(setTimeout(nextTrial, 900));
                    return;
                }
                if (state === 'go') {
                    clearTimeout(timer);
                    const rt = Math.round(performance.now() - shownAt);
                    rts.push(rt);
                    hits++;
                    lastEl.textContent = `${rt} ms`;
                    return between();
                }
                if (state === 'nogo') {
                    clearTimeout(timer);
                    falseAlarms++;
                    lastEl.textContent = 'não era';
                    state = 'between';
                    show('<span class="rt-text">Era para frear</span>', 'early');
                    timer = utils.registerTimer(setTimeout(nextTrial, 900));
                }
            }

            area.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
            area.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(); } });
            document.addEventListener('keydown', function keyHandler(e) {
                if (!container.isConnected || state === 'done') return document.removeEventListener('keydown', keyHandler);
                if (e.key === ' ' && document.activeElement !== area) { e.preventDefault(); press(); }
            });

            function finish() {
                state = 'done';
                const sorted = [...rts].sort((a, b) => a - b);
                const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : p.slowMs;
                const speed = Math.max(0, Math.min(1, (p.slowMs - median) / (p.slowMs - p.fastMs)));
                const goTotal = p.trials - nogoCount;
                const hitRate = goTotal ? hits / goTotal : 0;
                const brake = nogoCount ? rejections / nogoCount : 1;
                const accuracy = p.nogo ? (hitRate + brake) / 2 : hitRate;
                const score = Math.round(100 * Math.max(0, accuracy * (0.45 + 0.55 * speed) - early * 0.03));
                onComplete({
                    score,
                    correct: hits + rejections,
                    total: p.trials,
                    time: Math.round((Date.now() - startTime) / 1000),
                    detail: p.nogo
                        ? `Mediana ${median} ms · freou ${rejections} de ${nogoCount}`
                        : `Mediana ${median} ms · melhor ${sorted[0] ?? '·'} ms`
                });
            }
        }
    }
];
