import * as utils from '../core/utils.js';
import { rotationParams, opSpanParams, levelForDifficulty } from '../training/params.js';
import { randomPolyomino, mirror, polyominoSVG } from '../content/polyomino.js';

/**
 * Mentis: exercícios novos
 * 1. Rotação Mental: a peça girada é a mesma ou a espelhada?
 * 2. Conta e Letra: confira contas enquanto guarda letras na ordem (span complexo).
 */

export const rotation = {
    id: 'mental-rotation',
    name: 'Rotação Mental',
    description: 'Gire a peça de cabeça e diga se é a mesma ou o seu reflexo no espelho.',
    category: 'patterns',
    icon: '',
    init(container, difficulty, onComplete, opts = {}) {
        const p = rotationParams(opts.level || levelForDifficulty(difficulty));
        let trial = 0;
        let right = 0;
        const rts = [];
        const startTime = Date.now();
        let current = null;
        let shownAt = 0;

        container.innerHTML = `
            <div class="exercise-score-bar">
                <span>Rodada <span class="score-value" id="rot-round">0/${p.trials}</span></span>
                <span>Acertos <span class="score-value" id="rot-right">0</span></span>
            </div>
            <div class="exercise-area">
                <p class="exercise-prompt">A da direita é a mesma peça, só girada?</p>
                <div class="rot-pair" id="rot-pair"></div>
                <div class="match-buttons rot-buttons">
                    <button type="button" class="btn btn-secondary btn-lg" data-same="1">Mesma <kbd>←</kbd></button>
                    <button type="button" class="btn btn-secondary btn-lg" data-same="0">Espelhada <kbd>→</kbd></button>
                </div>
            </div>
        `;
        const pair = container.querySelector('#rot-pair');
        const roundEl = container.querySelector('#rot-round');
        const rightEl = container.querySelector('#rot-right');

        function next() {
            if (trial >= p.trials) return finish();
            trial++;
            roundEl.textContent = `${trial}/${p.trials}`;
            const cells = randomPolyomino(p.cells);
            const same = Math.random() < 0.5;
            const steps = p.maxAngle / 15;
            const angle = (1 + Math.floor(Math.random() * steps)) * 15 * (Math.random() < 0.5 ? -1 : 1);
            const base = p.rotateBoth ? Math.floor(Math.random() * 24) * 15 : 0;
            current = { same };
            pair.innerHTML = `
                <span class="rot-card">${polyominoSVG(cells, base)}</span>
                <span class="rot-card">${polyominoSVG(same ? cells : mirror(cells), base + angle)}</span>
            `;
            shownAt = performance.now();
        }

        function answer(saysSame) {
            if (!current || trial > p.trials) return;
            const ok = saysSame === current.same;
            current = null;
            rts.push(performance.now() - shownAt);
            if (ok) { right++; rightEl.textContent = right; }
            pair.classList.remove('flash-wrong', 'flash-right');
            void pair.offsetWidth;
            pair.classList.add(ok ? 'flash-right' : 'flash-wrong');
            utils.registerTimer(setTimeout(next, ok ? 250 : 700));
        }

        container.querySelector('.rot-buttons').addEventListener('click', (e) => {
            const b = e.target.closest('[data-same]');
            if (b) answer(b.dataset.same === '1');
        });
        document.addEventListener('keydown', function keyHandler(e) {
            if (!container.isConnected || trial > p.trials) return document.removeEventListener('keydown', keyHandler);
            if (e.key === 'ArrowLeft') answer(true);
            if (e.key === 'ArrowRight') answer(false);
        });

        function finish() {
            trial = p.trials + 1;
            const sorted = [...rts].sort((a, b) => a - b);
            const median = sorted[Math.floor(sorted.length / 2)] || p.expectedMs;
            const acc = right / p.trials;
            // Acertar no chute dá 50%: a nota conta só o que passa do acaso.
            const beyondChance = Math.max(0, (acc - 0.5) / 0.5);
            const speed = Math.max(0, Math.min(1, (p.expectedMs * 2 - median) / p.expectedMs));
            onComplete({
                score: Math.round(100 * beyondChance * (0.7 + 0.3 * speed)),
                correct: right,
                total: p.trials,
                time: Math.round((Date.now() - startTime) / 1000),
                detail: `${right} de ${p.trials} · mediana ${(median / 1000).toFixed(1).replace('.', ',')} s`
            });
        }

        next();
    }
};

const LETTERS = ['F', 'H', 'J', 'K', 'L', 'N', 'P', 'Q', 'R', 'S', 'T', 'Y'];

function equation(hard) {
    const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    let text, value;
    if (hard) {
        const a = r(2, 9), b = r(2, 9), c = r(1, 9);
        const plus = Math.random() < 0.5;
        value = plus ? a * b + c : a * b - c;
        text = `${a} × ${b} ${plus ? '+' : '−'} ${c}`;
    } else {
        const a = r(2, 9), b = r(1, 9);
        const plus = Math.random() < 0.6 || b > a;
        value = plus ? a + b : a - b;
        text = `${a} ${plus ? '+' : '−'} ${b}`;
    }
    const truth = Math.random() < 0.5;
    const shown = truth ? value : value + (Math.random() < 0.5 ? -1 : 1) * r(1, 3);
    return { text: `${text} = ${shown}`, truth };
}

export const opSpan = {
    id: 'operation-span',
    name: 'Conta e Letra',
    description: 'Confira contas enquanto guarda letras na ordem. Treina a memória de trabalho sob distração.',
    category: 'memory',
    icon: '',
    init(container, difficulty, onComplete, opts = {}) {
        const p = opSpanParams(opts.level || levelForDifficulty(difficulty));
        const startTime = Date.now();
        let setIdx = -1;
        let recalled = 0;
        let mathRight = 0;
        let mathTotal = 0;
        const totalLetters = p.sets.reduce((a, b) => a + b, 0);

        const bar = () => `
            <div class="exercise-score-bar">
                <span>Série <span class="score-value">${setIdx + 1}/${p.sets.length}</span></span>
                <span>Contas certas <span class="score-value">${mathRight}/${mathTotal}</span></span>
            </div>`;

        function nextSet() {
            setIdx++;
            if (setIdx >= p.sets.length) return finish();
            const letters = utils.shuffleArray(LETTERS).slice(0, p.sets[setIdx]);
            step(letters, 0);
        }

        function step(letters, k) {
            if (k >= letters.length) return recall(letters);
            const eq = equation(p.hard);
            container.innerHTML = `${bar()}
                <div class="exercise-area">
                    <p class="exercise-prompt">A conta está certa?</p>
                    <div class="math-problem ospan-eq">${eq.text}</div>
                    <div class="match-buttons">
                        <button type="button" class="btn btn-secondary btn-lg" data-v="1">Certa</button>
                        <button type="button" class="btn btn-secondary btn-lg" data-v="0">Errada</button>
                    </div>
                    <div class="agora-meter thin show-meter"><span id="ospan-timer" style="width:100%"></span></div>
                </div>`;
            const t = container.querySelector('#ospan-timer');
            utils.registerTimer(setTimeout(() => { t.style.transition = `width ${p.mathMs}ms linear`; t.style.width = '0%'; }, 30));
            let done = false;
            const go = (v) => {
                if (done) return;
                done = true;
                mathTotal++;
                if (v === eq.truth) mathRight++;
                showLetter(letters, k);
            };
            const timeout = utils.registerTimer(setTimeout(() => go(null), p.mathMs));
            container.querySelector('.match-buttons').addEventListener('click', (e) => {
                const b = e.target.closest('[data-v]');
                if (!b) return;
                clearTimeout(timeout);
                go(b.dataset.v === '1');
            });
        }

        function showLetter(letters, k) {
            container.innerHTML = `${bar()}
                <div class="exercise-area">
                    <p class="exercise-prompt">Guarde a letra</p>
                    <div class="ospan-letter" aria-live="polite">${letters[k]}</div>
                </div>`;
            utils.registerTimer(setTimeout(() => step(letters, k + 1), p.letterMs));
        }

        function recall(letters) {
            const picked = [];
            container.innerHTML = `${bar()}
                <div class="exercise-area">
                    <p class="exercise-prompt">Toque as ${letters.length} letras na ordem em que apareceram.</p>
                    <div class="ospan-slots" id="slots">${letters.map(() => '<span class="ospan-slot"></span>').join('')}</div>
                    <div class="ospan-grid" id="ospan-grid">
                        ${LETTERS.map(l => `<button type="button" class="option-btn" data-l="${l}">${l}</button>`).join('')}
                    </div>
                    <div class="ospan-actions">
                        <button type="button" class="btn btn-ghost" id="ospan-undo">Apagar</button>
                        <button type="button" class="btn btn-primary" id="ospan-ok">Conferir</button>
                    </div>
                </div>`;
            const slots = container.querySelectorAll('.ospan-slot');
            const paint = () => slots.forEach((s, i) => { s.textContent = picked[i] || ''; });
            container.querySelector('#ospan-grid').addEventListener('click', (e) => {
                const b = e.target.closest('[data-l]');
                if (!b || picked.length >= letters.length) return;
                picked.push(b.dataset.l);
                paint();
            });
            container.querySelector('#ospan-undo').addEventListener('click', () => { picked.pop(); paint(); });
            container.querySelector('#ospan-ok').addEventListener('click', (e) => {
                e.currentTarget.disabled = true;
                let ok = 0;
                letters.forEach((l, i) => {
                    const hit = picked[i] === l;
                    if (hit) ok++;
                    slots[i].classList.add(hit ? 'hit' : 'miss');
                    slots[i].textContent = l;
                });
                recalled += ok;
                utils.registerTimer(setTimeout(nextSet, 1600));
            });
        }

        function finish() {
            const recall = recalled / totalLetters;
            const math = mathTotal ? mathRight / mathTotal : 0;
            // As contas são a distração: abaixo de 85% de acerto nelas, a nota cai junto.
            const mathFactor = Math.min(1, math / 0.85);
            onComplete({
                score: Math.round(100 * recall * mathFactor),
                correct: recalled,
                total: totalLetters,
                time: Math.round((Date.now() - startTime) / 1000),
                detail: `${recalled} de ${totalLetters} letras · contas ${Math.round(math * 100)}%`
            });
        }

        container.innerHTML = `
            <div class="exercise-area agora-ready">
                <p class="exercise-prompt">Conta, letra, conta, letra.</p>
                <p class="exercise-hint">Responda cada conta e guarde a letra que vem depois. No fim de cada série, toque as letras na ordem.</p>
                <button type="button" class="btn btn-primary" id="ospan-start">Começar</button>
            </div>`;
        container.querySelector('#ospan-start').addEventListener('click', nextSet);
    }
};
