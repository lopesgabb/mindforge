import * as utils from '../core/utils.js';
/**
 * MindForge - Pattern Recognition Exercises
 * 1. Intruso (Odd One Out)
 * 2. Sequência Visual (Visual Sequence)
 * 3. Padrão de Cores (Color Pattern)
 */

export const patterns = [
    {
        id: 'odd-one-out',
        name: 'Intruso',
        description: 'Encontre o item que NÃO pertence ao grupo!',
        category: 'patterns',
        icon: '🔎',
        init(container, difficulty, onComplete) {
            const totalRounds = difficulty === 1 ? 8 : difficulty === 2 ? 10 : 12;
            let round = 0;
            let correct = 0;
            const startTime = Date.now();

            const groups = [
                { category: 'Frutas', members: ['🍎','🍊','🍋','🍇','🍉','🍓','🍌','🍑'], intruders: ['🚗','🏠','📚','⚽','🎸','✈️','💡','🔑'] },
                { category: 'Animais', members: ['🐱','🐶','🐰','🐻','🦊','🐸','🐵','🐼'], intruders: ['🌺','<i class="ph ph-music-note"></i>','📱','🍕','🎨','<i class="ph-fill ph-star"></i>','💎','🎲'] },
                { category: 'Esportes', members: ['⚽','🏀','🎾','🏐','🏈','⚾','🏓','🥊'], intruders: ['🍎','📚','<i class="ph ph-music-note"></i>','🌺','🏠','🚗','💡','🔑'] },
                { category: 'Música', members: ['<i class="ph ph-music-note"></i>','🎶','🎸','<i class="ph ph-piano-keys"></i>','🎺','<i class="ph ph-drum"></i>','🎷','🎻'], intruders: ['⚽','🍕','🚗','📚','🌺','🐱','💎','🔑'] },
                { category: 'Transporte', members: ['🚗','🚌','✈️','🚂','🚢','🏍️','🚁','🚲'], intruders: ['🍎','<i class="ph ph-music-note"></i>','⚽','🐱','🌺','💡','📚','🎲'] },
                { category: 'Clima', members: ['☀️','🌧️','⛈️','🌪️','❄️','🌈','⛅','🌫️'], intruders: ['🍎','🚗','⚽','🐱','<i class="ph ph-music-note"></i>','📱','💎','🔑'] },
                { category: 'Comida', members: ['🍕','🍔','🌮','🍣','🍜','🥗','🍰','🍩'], intruders: ['⚽','<i class="ph ph-music-note"></i>','🚗','🐱','✈️','💡','📚','🌺'] },
                { category: 'Natureza', members: ['🌺','🌸','🌻','🌷','🌹','💐','🌼','<i class="ph-fill ph-leaf"></i>'], intruders: ['🚗','⚽','<i class="ph ph-music-note"></i>','📱','🍕','💎','🐱','🔑'] }
            ];

            function showRound() {
                if (round >= totalRounds) {
                    const time = Math.round((Date.now() - startTime) / 1000);
                    const score = Math.round((correct / totalRounds) * 100);
                    return onComplete({
                        score,
                        correct,
                        total: totalRounds,
                        time,
                        detail: `${correct}/${totalRounds} corretas`
                    });
                }

                round++;
                const group = groups[Math.floor(Math.random() * groups.length)];
                const numItems = difficulty === 1 ? 4 : difficulty === 2 ? 6 : 8;
                const members = utils.shuffleArray(group.members).slice(0, numItems - 1);
                const intruder = group.intruders[Math.floor(Math.random() * group.intruders.length)];
                const allItems = utils.shuffleArray([...members, intruder]);
                const intruderIdx = allItems.indexOf(intruder);

                const cols = numItems <= 4 ? 2 : numItems <= 6 ? 3 : 4;

                container.innerHTML = `
                    <div class="exercise-score-bar">
                        <span>Rodada: <span class="score-value">${round}/${totalRounds}</span></span>
                        <span>Acertos: <span class="score-value">${correct}</span></span>
                    </div>
                    <div class="exercise-area">
                        <p style="color: var(--text-secondary); margin-bottom: var(--sp-md);">Qual NÃO pertence ao grupo?</p>
                        <div class="focus-grid" style="grid-template-columns: repeat(${cols}, 1fr); max-width: ${cols * 80}px;">
                            ${allItems.map((item, i) => `
                                <div class="focus-cell" data-index="${i}" style="font-size: 2rem;">${item}</div>
                            `).join('')}
                        </div>
                    </div>
                `;

                container.querySelector('.focus-grid').addEventListener('click', (e) => {
                    const cell = e.target.closest('.focus-cell');
                    if (!cell) return;
                    const idx = parseInt(cell.dataset.index);

                    if (idx === intruderIdx) {
                        cell.classList.add('correct');
                        correct++;
                    } else {
                        cell.classList.add('wrong');
                        container.querySelector(`[data-index="${intruderIdx}"]`).classList.add('correct');
                    }

                    utils.registerTimer(setTimeout(() => showRound(), 600));
                });
            }

            showRound();
        }
    },
    {
        id: 'visual-sequence',
        name: 'Sequência Visual',
        description: 'Identifique o próximo item na sequência visual!',
        category: 'patterns',
        icon: '<i class="ph ph-arrows-clockwise"></i>',
        init(container, difficulty, onComplete) {
            const totalRounds = difficulty === 1 ? 6 : difficulty === 2 ? 8 : 10;
            let round = 0;
            let correct = 0;
            const startTime = Date.now();

            // Sequence patterns using emoji
            const sequencePatterns = [
                // Repeating AB pattern
                { seq: ['🔴','🔵','🔴','🔵'], answer: '🔴', wrongs: ['🟢','🔵','🟡'] },
                { seq: ['<i class="ph-fill ph-star"></i>','🌙','<i class="ph-fill ph-star"></i>','🌙'], answer: '<i class="ph-fill ph-star"></i>', wrongs: ['☀️','🌙','💫'] },
                // ABC repeating
                { seq: ['🟢','🟡','🔴','🟢','🟡'], answer: '🔴', wrongs: ['🟢','🔵','🟡'] },
                { seq: ['🐱','🐶','🐰','🐱','🐶'], answer: '🐰', wrongs: ['🐱','🐶','🐻'] },
                // Growing pattern
                { seq: ['<i class="ph-fill ph-star"></i>','<i class="ph-fill ph-star"></i><i class="ph-fill ph-star"></i>','<i class="ph-fill ph-star"></i><i class="ph-fill ph-star"></i><i class="ph-fill ph-star"></i>'], answer: '<i class="ph-fill ph-star"></i><i class="ph-fill ph-star"></i><i class="ph-fill ph-star"></i><i class="ph-fill ph-star"></i>', wrongs: ['<i class="ph-fill ph-star"></i><i class="ph-fill ph-star"></i>','<i class="ph-fill ph-star"></i><i class="ph-fill ph-star"></i><i class="ph-fill ph-star"></i>','<i class="ph-fill ph-star"></i>'] },
                { seq: ['🔵','🔵🔵','🔵🔵🔵'], answer: '🔵🔵🔵🔵', wrongs: ['🔵','🔵🔵🔵','🔵🔵'] },
                // Alternating with growth
                { seq: ['🍎','🍊','🍎🍎','🍊🍊'], answer: '🍎🍎🍎', wrongs: ['🍊🍊🍊','🍎🍎','🍊'] },
                // Shape rotation / transformation
                { seq: ['◀️','🔼','<i class="ph-fill ph-play-circle"></i>'], answer: '🔽', wrongs: ['◀️','🔼','<i class="ph-fill ph-play-circle"></i>'] },
                { seq: ['1️⃣','2️⃣','3️⃣','4️⃣'], answer: '5️⃣', wrongs: ['6️⃣','3️⃣','1️⃣'] },
                { seq: ['🌑','🌓','🌕'], answer: '🌗', wrongs: ['🌑','🌕','🌓'] },
                // Color sequence
                { seq: ['❤️','🧡','💛'], answer: '💚', wrongs: ['❤️','💜','🧡'] },
                { seq: ['🟥','🟧','🟨','🟩'], answer: '🟦', wrongs: ['🟥','🟧','🟪'] },
                // Size/count
                { seq: ['🏠','🏠🏠','🏠🏠🏠'], answer: '🏠🏠🏠🏠', wrongs: ['🏠🏠','🏠','🏠🏠🏠'] },
                // Animal families
                { seq: ['🐣','🐥','🐔'], answer: '🐓', wrongs: ['🐣','🐥','🐤'] },
                { seq: ['<i class="ph ph-plant"></i>','<i class="ph-fill ph-leaf"></i>','<i class="ph-fill ph-tree"></i>'], answer: '🎄', wrongs: ['<i class="ph ph-plant"></i>','<i class="ph-fill ph-leaf"></i>','🍀'] }
            ];

            const shuffledPatterns = utils.shuffleArray(sequencePatterns);

            function showRound() {
                if (round >= totalRounds) {
                    const time = Math.round((Date.now() - startTime) / 1000);
                    const score = Math.round((correct / totalRounds) * 100);
                    return onComplete({
                        score,
                        correct,
                        total: totalRounds,
                        time,
                        detail: `${correct}/${totalRounds} corretas`
                    });
                }

                const pattern = shuffledPatterns[round % shuffledPatterns.length];
                round++;

                const options = utils.shuffleArray([pattern.answer, ...pattern.wrongs.slice(0, 3)]);

                container.innerHTML = `
                    <div class="exercise-score-bar">
                        <span>Rodada: <span class="score-value">${round}/${totalRounds}</span></span>
                        <span>Acertos: <span class="score-value">${correct}</span></span>
                    </div>
                    <div class="exercise-area">
                        <p style="color: var(--text-secondary); margin-bottom: var(--sp-md);">Qual é o próximo da sequência?</p>
                        <div class="sequence-display">
                            ${pattern.seq.map(item => `<span>${item}</span>`).join('<span class="sequence-arrow">→</span>')}
                            <span class="sequence-arrow">→</span>
                            <span class="sequence-blank">?</span>
                        </div>
                        <div class="options-grid">
                            ${options.map((o, i) => `<button class="option-btn" data-idx="${i}">${o}</button>`).join('')}
                        </div>
                    </div>
                `;

                container.querySelector('.options-grid').addEventListener('click', (e) => {
                    const btn = e.target.closest('.option-btn');
                    if (!btn) return;
                    const idx = parseInt(btn.dataset.idx);

                    if (options[idx] === pattern.answer) {
                        btn.classList.add('correct');
                        correct++;
                    } else {
                        btn.classList.add('wrong');
                        // highlight correct
                        const correctIdx = options.indexOf(pattern.answer);
                        container.querySelector(`[data-idx="${correctIdx}"]`).classList.add('correct');
                    }

                    utils.registerTimer(setTimeout(() => showRound(), 700));
                });
            }

            showRound();
        }
    },
    {
        id: 'color-pattern',
        name: 'Padrão de Cores',
        description: 'Memorize o padrão de cores e reproduza-o de memória!',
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
