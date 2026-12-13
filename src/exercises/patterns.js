import * as utils from '../core/utils.js';
import { levelForDifficulty, colorPatternParams } from '../training/params.js';
import { INTRUSO, intrusoTier } from '../content/intruso.js';
import { generateSequence, sequenceTier, itemKey } from '../content/sequences.js';
import { figureGroup } from '../ui/figures.js';
/**
 * Mentis: exercícios de padrões
 * 1. Intruso (Odd One Out)
 * 2. Sequência Visual (Visual Sequence)
 * 3. Padrão de Cores (Color Pattern)
 */

export const patterns = [
    {
        id: 'odd-one-out',
        name: 'Intruso',
        description: 'Um item não pertence ao grupo. Descubra qual e por quê.',
        category: 'patterns',
        icon: '',
        init(container, difficulty, onComplete, opts = {}) {
            const tier = intrusoTier(opts.level || levelForDifficulty(difficulty));
            const totalRounds = 8;
            let round = 0;
            let correct = 0;
            const startTime = Date.now();
            // Maioria das rodadas no nível atual, algumas de revisão abaixo.
            const pool = INTRUSO.filter(g => g.tier === tier);
            const review = INTRUSO.filter(g => g.tier < tier);
            const order = utils.shuffleArray(pool);

            function pickGroup(i) {
                if (review.length && Math.random() < 0.25) return review[Math.floor(Math.random() * review.length)];
                return order[i % order.length];
            }

            function showRound() {
                if (round >= totalRounds) {
                    const time = Math.round((Date.now() - startTime) / 1000);
                    return onComplete({
                        score: Math.round((correct / totalRounds) * 100),
                        correct,
                        total: totalRounds,
                        time,
                        detail: `${correct} de ${totalRounds} intrusos encontrados`
                    });
                }

                const group = pickGroup(round);
                round++;
                const members = utils.shuffleArray(group.members).slice(0, 4);
                const intruder = group.intruders[Math.floor(Math.random() * group.intruders.length)];
                const allItems = utils.shuffleArray([...members, intruder.word]);
                const intruderIdx = allItems.indexOf(intruder.word);

                container.innerHTML = `
                    <div class="exercise-score-bar">
                        <span>Rodada <span class="score-value">${round}/${totalRounds}</span></span>
                        <span>Acertos <span class="score-value">${correct}</span></span>
                    </div>
                    <div class="exercise-area">
                        <p class="exercise-prompt">Qual não pertence ao grupo?</p>
                        <div class="word-options">
                            ${allItems.map((item, i) => `<button type="button" class="option-btn word-option" data-index="${i}">${item}</button>`).join('')}
                        </div>
                        <p class="exercise-why" id="why" role="status"></p>
                    </div>
                `;

                const optionsEl = container.querySelector('.word-options');
                optionsEl.addEventListener('click', (e) => {
                    const btn = e.target.closest('.word-option');
                    if (!btn || optionsEl.dataset.done) return;
                    optionsEl.dataset.done = '1';
                    const idx = parseInt(btn.dataset.index, 10);
                    const right = idx === intruderIdx;
                    if (right) correct++;
                    btn.classList.add(right ? 'correct' : 'wrong');
                    if (!right) optionsEl.querySelector(`[data-index="${intruderIdx}"]`).classList.add('correct');
                    container.querySelector('#why').innerHTML =
                        `<strong>${intruder.word}</strong> ${intruder.why}. Os outros ${group.rule}.`;
                    utils.registerTimer(setTimeout(() => showRound(), right ? 1800 : 2600));
                });
            }

            showRound();
        }
    },
    {
        id: 'visual-sequence',
        name: 'Sequência Visual',
        description: 'Descubra a regra que muda as figuras e escolha a próxima.',
        category: 'patterns',
        icon: '',
        init(container, difficulty, onComplete, opts = {}) {
            const tier = sequenceTier(opts.level || levelForDifficulty(difficulty));
            const totalRounds = 8;
            let round = 0;
            let correct = 0;
            const startTime = Date.now();

            const cell = (item) => `<span class="seq-cell">${figureGroup(item)}</span>`;

            function showRound() {
                if (round >= totalRounds) {
                    const time = Math.round((Date.now() - startTime) / 1000);
                    return onComplete({
                        score: Math.round((correct / totalRounds) * 100),
                        correct,
                        total: totalRounds,
                        time,
                        detail: `${correct} de ${totalRounds} regras descobertas`
                    });
                }
                round++;
                const r = generateSequence(tier);
                const answerKey = itemKey(r.answer);

                container.innerHTML = `
                    <div class="exercise-score-bar">
                        <span>Rodada <span class="score-value">${round}/${totalRounds}</span></span>
                        <span>Acertos <span class="score-value">${correct}</span></span>
                    </div>
                    <div class="exercise-area">
                        <p class="exercise-prompt">Qual vem depois?</p>
                        <div class="sequence-display figure-seq" aria-label="Sequência de ${r.seq.length} figuras">
                            ${r.seq.map(cell).join('')}
                            <span class="seq-cell seq-blank">?</span>
                        </div>
                        <div class="options-grid figure-options">
                            ${r.options.map((o, i) => `<button type="button" class="option-btn" data-key="${itemKey(o)}" aria-label="Opção ${i + 1}">${cell(o)}</button>`).join('')}
                        </div>
                        <p class="exercise-why" id="why" role="status"></p>
                    </div>
                `;

                const grid = container.querySelector('.options-grid');
                grid.addEventListener('click', (e) => {
                    const btn = e.target.closest('.option-btn');
                    if (!btn || grid.dataset.done) return;
                    grid.dataset.done = '1';
                    const right = btn.dataset.key === answerKey;
                    if (right) correct++;
                    btn.classList.add(right ? 'correct' : 'wrong');
                    if (!right) grid.querySelector(`[data-key="${answerKey}"]`)?.classList.add('correct');
                    container.querySelector('#why').textContent = r.why;
                    utils.registerTimer(setTimeout(() => showRound(), right ? 1400 : 2400));
                });
            }

            showRound();
        }
    },
    {
        id: 'color-pattern',
        name: 'Padrão de Cores',
        description: 'Guarde quais casas foram pintadas e de que cor, e refaça o desenho de memória.',
        category: 'patterns',
        icon: '',
        init(container, difficulty, onComplete, opts = {}) {
            const p = colorPatternParams(opts.level || levelForDifficulty(difficulty));
            const cells = p.size * p.size;
            const marked = Math.min(p.marked, cells - 2);
            // Tons Ágora bem distintos entre si, também para quem confunde vermelho e verde.
            const PALETTE = [
                { id: 'tinta', name: 'tinta', color: '#1A1816' },
                { id: 'bronze', name: 'bronze', color: '#B8873A' },
                { id: 'azul', name: 'azul', color: '#1D4F91' },
                { id: 'terracota', name: 'terracota', color: '#A63A2B' }
            ].slice(0, p.colors);
            let round = 0;
            let accSum = 0;
            let perfect = 0;
            const startTime = Date.now();

            const bar = () => `
                <div class="exercise-score-bar">
                    <span>Rodada <span class="score-value">${round}/${p.rounds}</span></span>
                    <span>Perfeitos <span class="score-value">${perfect}</span></span>
                </div>`;

            function showRound() {
                if (round >= p.rounds) {
                    const time = Math.round((Date.now() - startTime) / 1000);
                    return onComplete({
                        score: Math.round((accSum / p.rounds) * 100),
                        correct: perfect,
                        total: p.rounds,
                        time,
                        detail: `${perfect} de ${p.rounds} desenhos perfeitos`
                    });
                }
                round++;
                const pattern = Array(cells).fill(null);
                utils.shuffleArray([...Array(cells).keys()]).slice(0, marked)
                    .forEach((i, k) => { pattern[i] = PALETTE[k % PALETTE.length].id; });
                const colorOf = (id) => PALETTE.find(c => c.id === id)?.color;

                container.innerHTML = `${bar()}
                    <div class="exercise-area">
                        <p class="exercise-prompt">Guarde as casas pintadas.</p>
                        <div class="color-grid" style="grid-template-columns: repeat(${p.size}, 1fr);">
                            ${pattern.map(id => `<span class="color-cell"${id ? ` style="background:${colorOf(id)}"` : ''}></span>`).join('')}
                        </div>
                        <div class="agora-meter thin show-meter"><span id="show-timer" style="width:100%"></span></div>
                    </div>`;
                const timerBar = container.querySelector('#show-timer');
                utils.registerTimer(setTimeout(() => {
                    timerBar.style.transition = `width ${p.showMs}ms linear`;
                    timerBar.style.width = '0%';
                }, 30));
                utils.registerTimer(setTimeout(() => askPattern(pattern, colorOf), p.showMs));
            }

            function askPattern(pattern, colorOf) {
                let selected = PALETTE[0].id;
                const player = Array(cells).fill(null);
                container.innerHTML = `${bar()}
                    <div class="exercise-area">
                        <p class="exercise-prompt">Refaça o desenho.</p>
                        <p class="exercise-hint">Escolha a cor embaixo e toque nas casas. Tocar de novo apaga.</p>
                        <div class="color-grid" id="player-grid" style="grid-template-columns: repeat(${p.size}, 1fr);">
                            ${pattern.map((_, i) => `<button type="button" class="color-cell" data-idx="${i}" aria-label="Casa ${i + 1}, vazia"></button>`).join('')}
                        </div>
                        <div class="color-palette" id="color-palette" role="radiogroup" aria-label="Cor">
                            ${PALETTE.map((c, i) => `<button type="button" role="radio" aria-checked="${i === 0}" class="palette-color${i === 0 ? ' active' : ''}" data-color="${c.id}" aria-label="${c.name}" style="background:${c.color}"></button>`).join('')}
                        </div>
                        <button type="button" class="btn btn-primary" id="check-pattern">Conferir</button>
                    </div>`;

                const paletteEl = container.querySelector('#color-palette');
                paletteEl.addEventListener('click', (e) => {
                    const pc = e.target.closest('.palette-color');
                    if (!pc) return;
                    selected = pc.dataset.color;
                    paletteEl.querySelectorAll('.palette-color').forEach(b => {
                        const on = b === pc;
                        b.classList.toggle('active', on);
                        b.setAttribute('aria-checked', String(on));
                    });
                });

                const grid = container.querySelector('#player-grid');
                grid.addEventListener('click', (e) => {
                    const cell = e.target.closest('.color-cell');
                    if (!cell || grid.dataset.done) return;
                    const i = Number(cell.dataset.idx);
                    player[i] = player[i] === selected ? null : selected;
                    cell.style.background = player[i] ? colorOf(player[i]) : '';
                    cell.setAttribute('aria-label', `Casa ${i + 1}, ${player[i] || 'vazia'}`);
                });

                container.querySelector('#check-pattern').addEventListener('click', (e) => {
                    if (grid.dataset.done) return;
                    grid.dataset.done = '1';
                    e.currentTarget.disabled = true;
                    // Acerto = casas pintadas certas menos casas pintadas a mais, sobre as casas do desenho.
                    let hits = 0;
                    let extra = 0;
                    pattern.forEach((id, i) => {
                        const cell = grid.children[i];
                        if (id && player[i] === id) hits++;
                        else if (!id && player[i]) extra++;
                        if (id && player[i] !== id) { cell.classList.add('missed'); cell.style.background = colorOf(id); }
                        if (!id && player[i]) cell.classList.add('extra');
                    });
                    const acc = Math.max(0, (hits - extra) / marked);
                    accSum += acc;
                    if (acc === 1) perfect++;
                    utils.registerTimer(setTimeout(showRound, acc === 1 ? 700 : 1800));
                });
            }

            showRound();
        }
    }
];
