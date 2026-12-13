import * as utils from '../core/utils.js';
import * as Audio from '../core/audio.js';
import { nbackParams } from '../training/params.js';

/**
 * MindForge — Dual N-Back
 * The most scientifically studied working memory exercise.
 * User monitors two simultaneous streams (position + letter)
 * and indicates matches N steps back. With opts.level (carga adaptativa), N, length
 * and speed come from the stored level, so the load rises across sessions.
 */

export const nback = {
    id: 'dual-nback',
    name: 'Dual N-Back',
    description: 'Acompanhe posição e letra ao mesmo tempo e avise quando uma delas repete a de N rodadas atrás. Um dos treinos mais estudados em pesquisas sobre memória de trabalho.',
    category: 'advanced',
    icon: '<i class="ph ph-dna"></i>',
    init(container, difficulty, onComplete, opts = {}) {
        const configs = {
            1: { startN: 1, totalRounds: 20, interval: 3000 },
            2: { startN: 2, totalRounds: 25, interval: 2800 },
            3: { startN: 2, totalRounds: 30, interval: 2500 }
        };
        const config = opts.level ? nbackParams(opts.level) : configs[difficulty];
        const letters = ['C', 'F', 'H', 'K', 'L', 'Q', 'R', 'S', 'T'];

        let n = config.startN;
        let round = 0;
        let sequence = []; // { pos: 0-8, letter: string }
        let posHits = 0, posMisses = 0, posFalse = 0;
        let audHits = 0, audMisses = 0, audFalse = 0;
        let playerPosMatch = false;
        let playerAudMatch = false;
        let gameActive = true;
        const startTime = Date.now();

        // Generate sequence with ~30% match rate
        function generateSequence() {
            sequence = [];
            for (let i = 0; i < config.totalRounds; i++) {
                let pos = Math.floor(Math.random() * 9);
                let letter = letters[Math.floor(Math.random() * letters.length)];

                // Force some matches (30% chance for each)
                if (i >= n) {
                    if (Math.random() < 0.30) pos = sequence[i - n].pos;
                    if (Math.random() < 0.30) letter = sequence[i - n].letter;
                }

                sequence.push({ pos, letter });
            }
        }

        function isPosMatch(idx) {
            return idx >= n && sequence[idx].pos === sequence[idx - n].pos;
        }

        function isAudMatch(idx) {
            return idx >= n && sequence[idx].letter === sequence[idx - n].letter;
        }

        function renderUI() {
            container.innerHTML = `
                <div class="exercise-score-bar">
                    <span>N = <span class="score-value" id="nback-level" >${n}</span></span>
                    <span>Rodada: <span class="score-value" id="nback-round">0</span>/${config.totalRounds}</span>
                </div>
                <div class="exercise-area">
                    <div class="nback-grid" id="nback-grid">
                        ${Array.from({length: 9}, (_, i) => `<div class="nback-cell" data-pos="${i}"></div>`).join('')}
                    </div>
                    <div class="nback-letter" id="nback-letter"></div>
                    <div class="nback-controls">
                        <button type="button" class="btn btn-secondary nback-btn" id="btn-pos-match">
                            Mesma posição <kbd>A</kbd>
                        </button>
                        <button type="button" class="btn btn-secondary nback-btn" id="btn-aud-match">
                            Mesmo som <kbd>L</kbd>
                        </button>
                    </div>
                    <p class="exercise-hint" id="nback-hint">
                        Toque quando a posição ou a letra falada for igual à de ${n} rodada${n > 1 ? 's' : ''} atrás.
                    </p>
                </div>
            `;

            document.addEventListener('keydown', function keyHandler(e) {
                if (!container.isConnected || !container.querySelector('#btn-pos-match')) {
                    document.removeEventListener('keydown', keyHandler);
                    return;
                }
                const k = e.key.toLowerCase();
                if (k === 'a') container.querySelector('#btn-pos-match')?.click();
                if (k === 'l') container.querySelector('#btn-aud-match')?.click();
            });

            // Button events
            container.querySelector('#btn-pos-match').addEventListener('click', () => {
                playerPosMatch = true;
                const btn = container.querySelector('#btn-pos-match');
                btn.classList.add('selected');
                btn.style.borderColor = 'var(--ink)';
                btn.style.background = 'var(--ink)';
                btn.style.color = 'var(--paper)';
            });

            container.querySelector('#btn-aud-match').addEventListener('click', () => {
                playerAudMatch = true;
                const btn = container.querySelector('#btn-aud-match');
                btn.classList.add('selected');
                btn.style.borderColor = 'var(--ink)';
                btn.style.background = 'var(--ink)';
                btn.style.color = 'var(--paper)';
            });
        }

        function showStimulus(idx) {
            if (!gameActive) return;

            const item = sequence[idx];
            const roundEl = container.querySelector('#nback-round');
            const letterEl = container.querySelector('#nback-letter');
            const cells = container.querySelectorAll('.nback-cell');

            if (!roundEl) return;

            round = idx + 1;
            roundEl.textContent = round;
            playerPosMatch = false;
            playerAudMatch = false;

            // Reset buttons
            const btnPos = container.querySelector('#btn-pos-match');
            const btnAud = container.querySelector('#btn-aud-match');
            if (btnPos) {
                btnPos.classList.remove('selected');
                btnPos.style.borderColor = '';
                btnPos.style.background = '';
                btnPos.style.color = '';
            }
            if (btnAud) {
                btnAud.classList.remove('selected');
                btnAud.style.borderColor = '';
                btnAud.style.background = '';
                btnAud.style.color = '';
            }

            // Show position
            cells.forEach(c => c.classList.remove('active'));
            cells[item.pos].classList.add('active');

            // Show & speak letter
            letterEl.textContent = item.letter;
            letterEl.style.animation = 'none';
            letterEl.offsetHeight;
            letterEl.style.animation = 'popIn 0.2s ease';
            Audio.speakLetter(item.letter);

            // Hide after interval/2
            utils.registerTimer(setTimeout(() => {
                if (!container.contains(cells[item.pos])) return;
                cells[item.pos].classList.remove('active');
                letterEl.textContent = '';
            }, config.interval * 0.5));

            // Check response after interval
            utils.registerTimer(setTimeout(() => {
                if (!gameActive) return;
                checkResponse(idx);

                if (idx + 1 < config.totalRounds) {
                    showStimulus(idx + 1);
                } else {
                    endGame();
                }
            }, config.interval));
        }

        function checkResponse(idx) {
            const wasPos = isPosMatch(idx);
            const wasAud = isAudMatch(idx);

            // Position
            if (wasPos && playerPosMatch) posHits++;
            else if (wasPos && !playerPosMatch) posMisses++;
            else if (!wasPos && playerPosMatch) posFalse++;

            // Audio
            if (wasAud && playerAudMatch) audHits++;
            else if (wasAud && !playerAudMatch) audMisses++;
            else if (!wasAud && playerAudMatch) audFalse++;
        }

        function endGame() {
            gameActive = false;
            const time = Math.round((Date.now() - startTime) / 1000);

            const totalPosTargets = sequence.filter((_, i) => isPosMatch(i)).length;
            const totalAudTargets = sequence.filter((_, i) => isAudMatch(i)).length;

            const posAccuracy = totalPosTargets > 0 ? Math.round((posHits / totalPosTargets) * 100) : 100;
            const audAccuracy = totalAudTargets > 0 ? Math.round((audHits / totalAudTargets) * 100) : 100;
            const overallAccuracy = Math.round((posAccuracy + audAccuracy) / 2);

            // Penalize false alarms
            const falsePenalty = Math.min(30, (posFalse + audFalse) * 3);
            const score = Math.max(0, Math.min(100, overallAccuracy - falsePenalty));

            onComplete({
                score,
                correct: posHits + audHits,
                total: totalPosTargets + totalAudTargets,
                time,
                detail: `N=${n} | Pos: ${posAccuracy}% | Som: ${audAccuracy}%`
            });
        }

        // Init
        generateSequence();
        renderUI();

        // Start after brief delay
        utils.registerTimer(setTimeout(() => {
            showStimulus(0);
        }, 1500));
    }
};
