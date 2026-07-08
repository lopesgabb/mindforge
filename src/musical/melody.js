/**
 * MindForge — Melody Memory
 * Remember and reproduce note sequences on a virtual piano.
 * Uses Web Audio API for tone synthesis.
 */
import * as Audio from '../core/audio.js';

export const melody = {
    id: 'melody-memory',
    name: 'Memória de Melodia',
    description: 'Ouça a sequência de notas e reproduza no piano virtual. Ativa todo o córtex cerebral simultaneamente.',
    category: 'musical',
    icon: '<i class="ph ph-piano-keys"></i>',
    init(container, difficulty, onComplete) {
        const noteNames = difficulty === 1
            ? ['C4', 'D4', 'E4', 'F4', 'G4']
            : difficulty === 2
            ? ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4']
            : ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];

        const ptNames = { C: 'Dó', D: 'Ré', E: 'Mi', F: 'Fá', G: 'Sol', A: 'Lá', B: 'Si' };

        let seqLength = difficulty === 1 ? 3 : difficulty === 2 ? 3 : 4;
        let round = 0;
        let maxRound = 0;
        const startTime = Date.now();

        function generateSequence(len) {
            const seq = [];
            for (let i = 0; i < len; i++) {
                seq.push(noteNames[Math.floor(Math.random() * noteNames.length)]);
            }
            return seq;
        }

        function renderPiano() {
            return `
                <div class="piano-keys" id="piano-keys" style="
                    display: flex; gap: 4px; justify-content: center;
                    margin: var(--sp-lg) 0; touch-action: none;
                ">
                    ${noteNames.map(note => {
                        const letter = note[0];
                        const isSharp = note.includes('#');
                        return `
                            <button class="piano-key ${isSharp ? 'sharp' : ''}" data-note="${note}" style="
                                width: ${100 / noteNames.length}%;
                                max-width: 60px;
                                height: 120px;
                                border-radius: 0 0 var(--radius-md) var(--radius-md);
                                background: ${isSharp ? 'var(--bg-tertiary)' : 'linear-gradient(180deg, rgba(255,255,255,0.1), rgba(255,255,255,0.03))'};
                                border: 1px solid var(--border-glass);
                                color: var(--text-primary);
                                font-size: var(--fs-sm);
                                font-weight: 600;
                                cursor: pointer;
                                display: flex; flex-direction: column;
                                align-items: center; justify-content: flex-end;
                                padding-bottom: var(--sp-sm);
                                transition: all 0.1s;
                            ">
                                <span style="font-size: var(--fs-xs); color: var(--text-muted);">${ptNames[letter]}</span>
                            </button>
                        `;
                    }).join('')}
                </div>
            `;
        }

        function playSequence(seq) {
            return new Promise(resolve => {
                seq.forEach((note, i) => {
                    setTimeout(() => {
                        Audio.playNote(note, 0.4);
                        // Highlight key
                        const key = container.querySelector(`[data-note="${note}"]`);
                        if (key) {
                            key.style.background = 'var(--violet-500)';
                            key.style.transform = 'scaleY(0.97)';
                            key.style.boxShadow = '0 0 15px rgba(139,92,246,0.5)';
                            setTimeout(() => {
                                key.style.background = '';
                                key.style.transform = '';
                                key.style.boxShadow = '';
                            }, 350);
                        }
                    }, i * 600);
                });
                setTimeout(resolve, seq.length * 600 + 300);
            });
        }

        function showRound() {
            round++;
            const sequence = generateSequence(seqLength);

            container.innerHTML = `
                <div class="exercise-score-bar">
                    <span>Rodada: <span class="score-value">${round}</span></span>
                    <span>Notas: <span class="score-value" style="color:var(--cyan-400);">${seqLength}</span></span>
                </div>
                <div class="exercise-area">
                    <p id="melody-status" style="color: var(--text-secondary); text-align:center; margin-bottom: var(--sp-sm);">
                        <i class="ph ph-music-note"></i> Ouça a melodia...
                    </p>
                    <div id="note-display" style="display:flex; gap:4px; justify-content:center; min-height:30px; margin-bottom:var(--sp-sm);"></div>
                    ${renderPiano()}
                </div>
            `;

            const statusEl = container.querySelector('#melody-status');
            const noteDisplay = container.querySelector('#note-display');
            const pianoKeys = container.querySelector('#piano-keys');

            // Disable piano during playback
            pianoKeys.style.pointerEvents = 'none';
            pianoKeys.style.opacity = '0.5';

            // Play the sequence
            playSequence(sequence).then(() => {
                // Enable input
                pianoKeys.style.pointerEvents = 'auto';
                pianoKeys.style.opacity = '1';
                statusEl.textContent = 'Sua vez! Reproduza as notas';
                noteDisplay.innerHTML = sequence.map(() => `
                    <div style="width:24px;height:24px;border-radius:50%;border:2px solid var(--border-glass);"></div>
                `).join('');

                let playerNotes = [];

                pianoKeys.addEventListener('click', (e) => {
                    const key = e.target.closest('.piano-key');
                    if (!key) return;

                    const note = key.dataset.note;
                    Audio.playNote(note, 0.3);
                    playerNotes.push(note);

                    // Visual feedback
                    key.style.background = 'var(--cyan-500)';
                    key.style.transform = 'scaleY(0.97)';
                    setTimeout(() => {
                        key.style.background = '';
                        key.style.transform = '';
                    }, 200);

                    // Update display
                    const dots = noteDisplay.querySelectorAll('div');
                    const idx = playerNotes.length - 1;
                    if (dots[idx]) {
                        const isCorrect = playerNotes[idx] === sequence[idx];
                        dots[idx].style.background = isCorrect ? 'var(--green-400)' : 'var(--red-400)';
                        dots[idx].style.borderColor = isCorrect ? 'var(--green-400)' : 'var(--red-400)';
                    }

                    if (playerNotes.length >= sequence.length) {
                        pianoKeys.style.pointerEvents = 'none';

                        // Check
                        const allCorrect = playerNotes.every((n, i) => n === sequence[i]);

                        if (allCorrect) {
                            maxRound = round;
                            seqLength++;
                            statusEl.textContent = '<i class="ph ph-check-circle"></i> Perfeito! Sequência cresce!';
                            statusEl.style.color = 'var(--green-400)';
                            setTimeout(() => showRound(), 1000);
                        } else {
                            // Game over
                            const time = Math.round((Date.now() - startTime) / 1000);
                            const maxExpected = difficulty === 1 ? 6 : difficulty === 2 ? 8 : 10;
                            const startLen = difficulty === 1 ? 3 : difficulty === 2 ? 3 : 4;
                            const reached = startLen + maxRound;
                            const score = Math.min(100, Math.round(((reached - startLen) / (maxExpected - startLen)) * 100));

                            statusEl.textContent = '❌ Sequência incorreta';
                            statusEl.style.color = 'var(--red-400)';

                            setTimeout(() => {
                                onComplete({
                                    score: Math.max(10, score),
                                    correct: maxRound,
                                    total: maxExpected - startLen,
                                    time,
                                    detail: `Melodia máxima: ${reached} notas`
                                });
                            }, 800);
                        }
                    }
                });
            });
        }

        // Init audio context
        container.innerHTML = `
            <div class="exercise-area" style="text-align:center;">
                <p style="margin-bottom: var(--sp-lg);">Toque para ativar o áudio</p>
                <button class="btn btn-primary btn-lg" id="start-melody"><i class="ph ph-piano-keys"></i> Começar</button>
            </div>
        `;

        container.querySelector('#start-melody').addEventListener('click', () => {
            Audio.getContext();
            showRound();
        });
    }
};
