/**
 * MindForge — Rhythm Challenge
 * Tap-based rhythm game using Web Audio API for beat generation.
 */
import * as Audio from '../core/audio.js';

export const rhythm = {
    id: 'rhythm-challenge',
    name: 'Desafio de Ritmo',
    description: 'Ouça o padrão rítmico e reproduza tocando na tela. Treina processamento auditivo e coordenação motora.',
    category: 'musical',
    icon: '<i class="ph ph-metronome"></i>',
    init(container, difficulty, onComplete) {
        const totalRounds = difficulty === 1 ? 6 : difficulty === 2 ? 8 : 10;
        let round = 0;
        let correct = 0;
        const startTime = Date.now();

        function generatePattern() {
            const length = difficulty === 1 ? 3 + Math.floor(round / 2) : difficulty === 2 ? 4 + Math.floor(round / 2) : 5 + Math.floor(round / 3);
            const beats = [];
            const minGap = 200;
            const maxGap = difficulty === 1 ? 600 : difficulty === 2 ? 500 : 400;

            let time = 0;
            for (let i = 0; i < Math.min(length, 8); i++) {
                beats.push(time);
                time += minGap + Math.floor(Math.random() * (maxGap - minGap));
            }
            return beats;
        }

        function playPattern(beats) {
            return new Promise(resolve => {
                beats.forEach((t, i) => {
                    setTimeout(() => {
                        Audio.playBeat(800, 0.08);
                        Audio.vibrate(30);
                    }, t);
                });
                setTimeout(resolve, beats[beats.length - 1] + 500);
            });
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
                    detail: `${correct}/${totalRounds} ritmos corretos`
                });
            }

            round++;
            const pattern = generatePattern();

            container.innerHTML = `
                <div class="exercise-score-bar">
                    <span>Rodada: <span class="score-value">${round}/${totalRounds}</span></span>
                    <span>Acertos: <span class="score-value">${correct}</span></span>
                </div>
                <div class="exercise-area">
                    <p id="rhythm-status" style="color: var(--text-secondary); margin-bottom: var(--sp-lg); text-align:center;"><i class="ph ph-music-note"></i> Ouça o ritmo...</p>
                    <div class="rhythm-pad" id="rhythm-pad" style="
                        width: 200px; height: 200px; border-radius: 50%;
                        background: var(--gradient-primary);
                        display: flex; align-items: center; justify-content: center;
                        font-size: 3rem; cursor: pointer; user-select: none;
                        transition: transform 0.1s, box-shadow 0.1s;
                        box-shadow: var(--shadow-glow);
                        opacity: 0.4; pointer-events: none;
                    "><i class="ph ph-metronome"></i></div>
                    <div id="rhythm-beats" style="display: flex; gap: 4px; margin-top: var(--sp-lg); min-height: 20px; justify-content: center;"></div>
                </div>
            `;

            // Play the pattern
            const beatsDisplay = container.querySelector('#rhythm-beats');
            const pad = container.querySelector('#rhythm-pad');
            const statusEl = container.querySelector('#rhythm-status');

            // Show beat indicators during playback
            pattern.forEach((t, i) => {
                setTimeout(() => {
                    const dot = document.createElement('div');
                    dot.style.cssText = 'width:12px;height:12px;border-radius:50%;background:var(--violet-500);animation:popIn 0.2s ease;';
                    beatsDisplay.appendChild(dot);
                }, t);
            });

            playPattern(pattern).then(() => {
                // Enable input
                pad.style.opacity = '1';
                pad.style.pointerEvents = 'auto';
                statusEl.textContent = 'Sua vez! Toque no ritmo';
                beatsDisplay.innerHTML = '';

                const playerTimes = [];
                const inputStart = Date.now();
                let inputTimeout = null;

                function handleTap() {
                    const t = Date.now() - inputStart;
                    playerTimes.push(t);

                    // Visual feedback
                    pad.style.transform = 'scale(0.92)';
                    pad.style.boxShadow = '0 0 40px rgba(139,92,246,0.6)';
                    Audio.playBeat(800, 0.08);
                    Audio.vibrate(30);

                    setTimeout(() => {
                        pad.style.transform = 'scale(1)';
                        pad.style.boxShadow = 'var(--shadow-glow)';
                    }, 100);

                    // Beat indicator
                    const dot = document.createElement('div');
                    dot.style.cssText = 'width:12px;height:12px;border-radius:50%;background:var(--cyan-400);animation:popIn 0.2s ease;';
                    beatsDisplay.appendChild(dot);

                    // Reset timeout
                    clearTimeout(inputTimeout);
                    inputTimeout = setTimeout(() => checkRhythm(), 1500);

                    if (playerTimes.length >= pattern.length) {
                        clearTimeout(inputTimeout);
                        setTimeout(() => checkRhythm(), 300);
                    }
                }

                function checkRhythm() {
                    pad.style.pointerEvents = 'none';

                    // Normalize both patterns to start at 0
                    const normalize = (arr) => {
                        if (arr.length < 2) return arr;
                        const first = arr[0];
                        return arr.map(t => t - first);
                    };

                    const normPattern = normalize(pattern);
                    const normPlayer = normalize(playerTimes);

                    // Compare intervals
                    let totalError = 0;
                    const comparisons = Math.min(normPattern.length, normPlayer.length);

                    if (comparisons < 2) {
                        setTimeout(() => showRound(), 500);
                        return;
                    }

                    for (let i = 1; i < comparisons; i++) {
                        const patternInterval = normPattern[i] - normPattern[i - 1];
                        const playerInterval = normPlayer[i] - normPlayer[i - 1];
                        const error = Math.abs(patternInterval - playerInterval);
                        totalError += error;
                    }

                    const avgError = totalError / (comparisons - 1);
                    const tolerance = difficulty === 1 ? 200 : difficulty === 2 ? 150 : 100;

                    const isCorrect = avgError < tolerance && Math.abs(normPlayer.length - normPattern.length) <= 1;

                    if (isCorrect) {
                        correct++;
                        statusEl.innerHTML = '<i class="ph ph-check-circle"></i> Perfeito!';
                        statusEl.style.color = 'var(--green-400)';
                    } else {
                        statusEl.textContent = `❌ Erro médio: ${Math.round(avgError)}ms`;
                        statusEl.style.color = 'var(--red-400)';
                    }

                    setTimeout(() => showRound(), 1000);
                }

                pad.addEventListener('click', handleTap);
                pad.addEventListener('touchstart', (e) => {
                    e.preventDefault();
                    handleTap();
                }, { passive: false });
            });
        }

        // Init audio context on user interaction
        container.innerHTML = `
            <div class="exercise-area" style="text-align:center;">
                <p style="margin-bottom: var(--sp-lg);">Toque para ativar o áudio e começar</p>
                <button class="btn btn-primary btn-lg" id="start-rhythm"><i class="ph ph-music-note"></i> Começar</button>
            </div>
        `;

        container.querySelector('#start-rhythm').addEventListener('click', () => {
            Audio.getContext(); // Init audio context
            showRound();
        });
    }
};
