import * as utils from '../core/utils.js';
import { levelForDifficulty } from '../training/params.js';
import { generateMatrix, matrixTier } from '../content/matrices.js';
import { itemKey } from '../content/sequences.js';
import { ANALOGIAS, analogiaTier } from '../content/analogias.js';
import { generateNumSeq, numSeqTier } from '../content/numseq.js';
import { figureGroup } from '../ui/figures.js';
/**
 * Mentis: exercícios de lógica
 * 1. Sequência Numérica
 * 2. Matriz de Padrões
 * 3. Analogias
 */

export const logic = [
    {
        id: 'number-sequence',
        name: 'Sequência Numérica',
        description: 'Descubra a regra por trás dos números e complete a lacuna.',
        category: 'logic',
        icon: '',
        init(container, difficulty, onComplete, opts = {}) {
            const tier = numSeqTier(opts.level || levelForDifficulty(difficulty));
            const totalRounds = 8;
            let round = 0;
            let correct = 0;
            const startTime = Date.now();

            function showRound() {
                if (round >= totalRounds) {
                    const time = Math.round((Date.now() - startTime) / 1000);
                    return onComplete({
                        score: Math.round((correct / totalRounds) * 100),
                        correct, total: totalRounds, time,
                        detail: `${correct} de ${totalRounds} regras descobertas`
                    });
                }
                round++;
                const q = generateNumSeq(tier);

                container.innerHTML = `
                    <div class="exercise-score-bar">
                        <span>Rodada <span class="score-value">${round}/${totalRounds}</span></span>
                        <span>Acertos <span class="score-value">${correct}</span></span>
                    </div>
                    <div class="exercise-area">
                        <p class="exercise-prompt">Qual número falta?</p>
                        <div class="num-seq">
                            ${q.shown.map(n => n === null ? '<span class="num-blank">?</span>' : `<span>${n}</span>`).join('<span class="num-sep" aria-hidden="true">·</span>')}
                        </div>
                        <div class="options-grid num-options">
                            ${q.options.map(o => `<button type="button" class="option-btn" data-value="${o}">${o}</button>`).join('')}
                        </div>
                        <p class="exercise-why" id="why" role="status"></p>
                    </div>
                `;

                const box = container.querySelector('.options-grid');
                box.addEventListener('click', (e) => {
                    const btn = e.target.closest('.option-btn');
                    if (!btn || box.dataset.done) return;
                    box.dataset.done = '1';
                    const right = Number(btn.dataset.value) === q.answer;
                    if (right) correct++;
                    btn.classList.add(right ? 'correct' : 'wrong');
                    if (!right) box.querySelector(`[data-value="${q.answer}"]`)?.classList.add('correct');
                    container.querySelector('#why').textContent = q.why;
                    utils.registerTimer(setTimeout(showRound, right ? 1400 : 2600));
                });
            }

            showRound();
        }
    },
    {
        id: 'pattern-matrix',
        name: 'Matriz de Padrões',
        description: 'Ache as regras que ligam linhas e colunas e escolha a peça que falta.',
        category: 'logic',
        icon: '',
        init(container, difficulty, onComplete, opts = {}) {
            const tier = matrixTier(opts.level || levelForDifficulty(difficulty));
            const totalRounds = 8;
            let round = 0;
            let correct = 0;
            const startTime = Date.now();

            function showRound() {
                if (round >= totalRounds) {
                    const time = Math.round((Date.now() - startTime) / 1000);
                    return onComplete({
                        score: Math.round((correct / totalRounds) * 100),
                        correct, total: totalRounds, time,
                        detail: `${correct} de ${totalRounds} matrizes resolvidas`
                    });
                }
                round++;
                const m = generateMatrix(tier);
                const answerKey = itemKey(m.answer);

                container.innerHTML = `
                    <div class="exercise-score-bar">
                        <span>Rodada <span class="score-value">${round}/${totalRounds}</span></span>
                        <span>Acertos <span class="score-value">${correct}</span></span>
                    </div>
                    <div class="exercise-area">
                        <p class="exercise-prompt">Qual peça completa a matriz?</p>
                        <div class="matrix-grid" aria-label="Matriz de 3 por 3 com a última peça faltando">
                            ${m.grid.map((it, i) => i === 8
                                ? '<span class="matrix-cell matrix-blank">?</span>'
                                : `<span class="matrix-cell">${figureGroup(it)}</span>`).join('')}
                        </div>
                        <div class="options-grid matrix-options">
                            ${m.options.map((o, i) => `<button type="button" class="option-btn" data-key="${itemKey(o)}" aria-label="Opção ${i + 1}"><span class="matrix-cell">${figureGroup(o)}</span></button>`).join('')}
                        </div>
                        <p class="exercise-why" id="why" role="status"></p>
                    </div>
                `;

                const opts = container.querySelector('.matrix-options');
                opts.addEventListener('click', (e) => {
                    const btn = e.target.closest('.option-btn');
                    if (!btn || opts.dataset.done) return;
                    opts.dataset.done = '1';
                    const right = btn.dataset.key === answerKey;
                    if (right) correct++;
                    btn.classList.add(right ? 'correct' : 'wrong');
                    if (!right) opts.querySelector(`[data-key="${answerKey}"]`)?.classList.add('correct');
                    container.querySelector('#why').textContent = m.why;
                    utils.registerTimer(setTimeout(showRound, right ? 1500 : 2800));
                });
            }

            showRound();
        }
    },
    {
        id: 'word-analogy',
        name: 'Analogias',
        description: 'A está para B assim como C está para quê? Ache a relação e complete.',
        category: 'logic',
        icon: '',
        init(container, difficulty, onComplete, opts = {}) {
            const tier = analogiaTier(opts.level || levelForDifficulty(difficulty));
            const totalRounds = 8;
            let round = 0;
            let correct = 0;
            const startTime = Date.now();

            // Maioria no nível da carga, um pouco do nível anterior para revisar.
            const main = utils.shuffleArray(ANALOGIAS.filter(q => q.tier === tier));
            const review = utils.shuffleArray(ANALOGIAS.filter(q => q.tier < tier));
            const deck = utils.shuffleArray([...main.slice(0, tier > 1 ? 6 : 8), ...review.slice(0, 2)]).slice(0, totalRounds);

            function showRound() {
                if (round >= totalRounds) {
                    const time = Math.round((Date.now() - startTime) / 1000);
                    return onComplete({
                        score: Math.round((correct / totalRounds) * 100),
                        correct, total: totalRounds, time,
                        detail: `${correct} de ${totalRounds} relações encontradas`
                    });
                }
                const q = deck[round];
                round++;
                const options = utils.shuffleArray([q.answer, ...q.wrongs.slice(0, 3)]);
                const esc = utils.escapeHTML;

                container.innerHTML = `
                    <div class="exercise-score-bar">
                        <span>Rodada <span class="score-value">${round}/${totalRounds}</span></span>
                        <span>Acertos <span class="score-value">${correct}</span></span>
                    </div>
                    <div class="exercise-area">
                        <p class="analogy-text">
                            <span class="analogy-highlight">${esc(q.a)}</span> está para <span class="analogy-highlight">${esc(q.b)}</span><br>
                            assim como <span class="analogy-highlight">${esc(q.c)}</span> está para <span class="analogy-question">?</span>
                        </p>
                        <div class="word-options">
                            ${options.map(o => `<button type="button" class="word-option" data-value="${esc(o)}">${esc(o)}</button>`).join('')}
                        </div>
                        <p class="exercise-why" id="why" role="status"></p>
                    </div>
                `;

                const box = container.querySelector('.word-options');
                box.addEventListener('click', (e) => {
                    const btn = e.target.closest('.word-option');
                    if (!btn || box.dataset.done) return;
                    box.dataset.done = '1';
                    const right = btn.dataset.value === q.answer;
                    if (right) correct++;
                    btn.classList.add(right ? 'correct' : 'wrong');
                    if (!right) [...box.children].find(b => b.dataset.value === q.answer)?.classList.add('correct');
                    container.querySelector('#why').textContent = `A relação é ${q.rel}.`;
                    utils.registerTimer(setTimeout(showRound, right ? 1500 : 2600));
                });
            }

            showRound();
        }
    }
];
