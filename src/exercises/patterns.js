import * as utils from '../core/utils.js';
import { levelForDifficulty } from '../training/params.js';
import { INTRUSO, intrusoTier } from '../content/intruso.js';
import { generateSequence, sequenceTier, itemKey } from '../content/sequences.js';
import { figure } from '../ui/figures.js';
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

            const cell = (item) => `<span class="seq-cell">${
                Array.from({ length: item.count }, () => figure(item.shape, item.fill, { size: item.count > 2 ? 22 : 30, rotate: item.rot % 360, label: false })).join('')
            }</span>`;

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
        description: 'Guarde o desenho de cores na grade e refaça-o de memória.',
        category: 'patterns',
        icon: '🎨',
        init(container, difficulty, onComplete) {
            const gridSize = difficulty === 1 ? 3 : difficulty === 2 ? 4 : 5;
            const totalRounds = difficulty === 1 ? 5 : difficulty === 2 ? 6 : 7;
            const showTime = difficulty === 1 ? 4000 : difficulty === 2 ? 3000 : 2500;
            let round = 0;
            let correct = 0;
            const startTime = Date.now();

            const palette = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#8b5cf6', '#ec4899'];
            const usedColors = palette.slice(0, difficulty === 1 ? 3 : difficulty === 2 ? 4 : 5);

            function generatePattern() {
                const cells = gridSize * gridSize;
                return Array.from({ length: cells }, () =>
                    usedColors[Math.floor(Math.random() * usedColors.length)]
                );
            }

            function showRound() {
                if (round >= totalRounds) {
                    const time = Math.round((Date.now() - startTime) / 1000);
                    const score = Math.round((correct / totalRounds) * 100);
                    return onComplete({
                        score,
                        correct,
                        total: totalRounds,
                        time,
                        detail: `${correct}/${totalRounds} padrões corretos`
                    });
                }

                round++;
                const pattern = generatePattern();

                // Show phase
                container.innerHTML = `
                    <div class="exercise-score-bar">
                        <span>Rodada: <span class="score-value">${round}/${totalRounds}</span></span>
                        <span>Acertos: <span class="score-value">${correct}</span></span>
                    </div>
                    <div class="exercise-area">
                        <p style="color: var(--text-secondary); margin-bottom: var(--sp-md);">Memorize as cores!</p>
                        <div class="color-grid" style="grid-template-columns: repeat(${gridSize}, 1fr); max-width: ${gridSize * 64}px;">
                            ${pattern.map(color => `
                                <div class="color-cell" style="background: ${color};"></div>
                            `).join('')}
                        </div>
                        <div class="progress-bar" style="width: 200px; margin-top: var(--sp-lg);">
                            <div class="progress-fill" id="show-timer" style="width: 100%;"></div>
                        </div>
                    </div>
                `;

                const timerBar = container.querySelector('#show-timer');
                utils.registerTimer(setTimeout(() => {
                    timerBar.style.transition = `width ${showTime}ms linear`;
                    timerBar.style.width = '0%';
                }, 50));

                utils.registerTimer(setTimeout(() => {
                    // Input phase
                    let selectedColor = usedColors[0];
                    const playerPattern = Array(pattern.length).fill(null);

                    container.innerHTML = `
                        <div class="exercise-score-bar">
                            <span>Rodada: <span class="score-value">${round}/${totalRounds}</span></span>
                            <span>Acertos: <span class="score-value">${correct}</span></span>
                        </div>
                        <div class="exercise-area">
                            <p style="color: var(--text-secondary); margin-bottom: var(--sp-md);">Reproduza o padrão!</p>
                            <div class="color-grid" id="player-grid" style="grid-template-columns: repeat(${gridSize}, 1fr); max-width: ${gridSize * 64}px;">
                                ${pattern.map((_, i) => `
                                    <div class="color-cell" data-idx="${i}" style="background: var(--bg-tertiary); border: 2px solid var(--border-glass);"></div>
                                `).join('')}
                            </div>
                            <div class="color-palette" id="color-palette">
                                ${usedColors.map((c, i) => `
                                    <div class="palette-color ${i === 0 ? 'active' : ''}" data-color="${c}" style="background: ${c};"></div>
                                `).join('')}
                            </div>
                            <button class="btn btn-primary" id="check-pattern" style="margin-top: var(--sp-lg);">Verificar ✓</button>
                        </div>
                    `;

                    const paletteEl = container.querySelector('#color-palette');
                    paletteEl.addEventListener('click', (e) => {
                        const pc = e.target.closest('.palette-color');
                        if (!pc) return;
                        selectedColor = pc.dataset.color;
                        paletteEl.querySelectorAll('.palette-color').forEach(p => p.classList.remove('active'));
                        pc.classList.add('active');
                    });

                    const gridEl = container.querySelector('#player-grid');
                    gridEl.addEventListener('click', (e) => {
                        const cell = e.target.closest('.color-cell');
                        if (!cell) return;
                        const idx = parseInt(cell.dataset.idx);
                        cell.style.background = selectedColor;
                        cell.style.borderColor = 'transparent';
                        playerPattern[idx] = selectedColor;
                    });

                    container.querySelector('#check-pattern').addEventListener('click', () => {
                        let matchCount = 0;
                        for (let i = 0; i < pattern.length; i++) {
                            if (playerPattern[i] === pattern[i]) matchCount++;
                        }
                        const accuracy = matchCount / pattern.length;
                        if (accuracy >= 0.8) correct++;
                        utils.registerTimer(setTimeout(() => showRound(), 500));
                    });
                }, showTime));
            }

            showRound();
        }
    }
];
