import * as utils from '../core/utils.js';
/**
 * MindForge — MOT (Multiple Object Tracking)
 * Train divided attention by tracking specific moving objects among distractors.
 */

export const mot = {
    id: 'mot-tracking',
    name: 'Rastreamento Visual (MOT)',
    description: 'Memorize as bolas destacadas, depois rastreie-as enquanto se movem. Treina atenção dividida e rastreamento visual.',
    category: 'advanced',
    icon: '<i class="ph ph-eyes"></i>',
    init(container, difficulty, onComplete) {
        const configs = {
            1: { total: 8, targets: 3, speed: 1.5, trackTime: 6000 },
            2: { total: 10, targets: 4, speed: 2.0, trackTime: 8000 },
            3: { total: 14, targets: 5, speed: 2.5, trackTime: 10000 }
        };
        const config = configs[difficulty];
        const totalRounds = difficulty === 1 ? 5 : difficulty === 2 ? 6 : 7;
        let round = 0;
        let totalCorrect = 0;
        let totalTargets = 0;
        const startTime = Date.now();

        container.innerHTML = `
            <div class="exercise-score-bar">
                <span>Rodada: <span class="score-value" id="mot-round">0</span>/${totalRounds}</span>
                <span>Acertos: <span class="score-value" id="mot-correct">0</span></span>
            </div>
            <div class="exercise-area">
                <canvas id="mot-canvas" class="mot-canvas" width="350" height="350"></canvas>
                <p id="mot-status" style="color: var(--text-secondary); margin-top: var(--sp-sm); text-align:center; font-size: var(--fs-sm);">Preparando...</p>
            </div>
        `;

        const canvas = container.querySelector('#mot-canvas');
        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const displaySize = Math.min(350, window.innerWidth - 40);
        canvas.style.width = displaySize + 'px';
        canvas.style.height = displaySize + 'px';
        canvas.width = displaySize * dpr;
        canvas.height = displaySize * dpr;
        ctx.scale(dpr, dpr);

        const W = displaySize;
        const H = displaySize;
        const BALL_R = 14;

        let balls = [];
        let targetIndices = [];
        let phase = 'idle'; // idle, highlight, tracking, select
        let animFrame = null;
        let selectedBalls = new Set();

        function initBalls() {
            balls = [];
            selectedBalls.clear();
            for (let i = 0; i < config.total; i++) {
                let x, y, overlapping;
                do {
                    x = BALL_R + Math.random() * (W - 2 * BALL_R);
                    y = BALL_R + Math.random() * (H - 2 * BALL_R);
                    overlapping = balls.some(b => Math.hypot(b.x - x, b.y - y) < BALL_R * 3);
                } while (overlapping);

                const angle = Math.random() * Math.PI * 2;
                balls.push({
                    x, y,
                    vx: Math.cos(angle) * config.speed,
                    vy: Math.sin(angle) * config.speed
                });
            }

            // Pick targets
            const indices = Array.from({length: config.total}, (_, i) => i);
            targetIndices = utils.shuffleArray(indices).slice(0, config.targets);
        }

        function updateBalls() {
            balls.forEach(b => {
                b.x += b.vx;
                b.y += b.vy;

                if (b.x - BALL_R < 0 || b.x + BALL_R > W) b.vx *= -1;
                if (b.y - BALL_R < 0 || b.y + BALL_R > H) b.vy *= -1;

                b.x = Math.max(BALL_R, Math.min(W - BALL_R, b.x));
                b.y = Math.max(BALL_R, Math.min(H - BALL_R, b.y));
            });
        }

        function draw() {
            ctx.clearRect(0, 0, W, H);

            // Background
            ctx.fillStyle = 'rgba(10, 10, 26, 0.3)';
            ctx.fillRect(0, 0, W, H);

            balls.forEach((b, i) => {
                ctx.beginPath();
                ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);

                if (phase === 'highlight' && targetIndices.includes(i)) {
                    ctx.fillStyle = '#8b5cf6';
                    ctx.shadowColor = '#8b5cf6';
                    ctx.shadowBlur = 12;
                } else if (phase === 'select') {
                    if (selectedBalls.has(i)) {
                        ctx.fillStyle = '#06b6d4';
                        ctx.shadowColor = '#06b6d4';
                        ctx.shadowBlur = 8;
                    } else {
                        ctx.fillStyle = 'rgba(255,255,255,0.25)';
                        ctx.shadowBlur = 0;
                    }
                } else {
                    ctx.fillStyle = 'rgba(255,255,255,0.25)';
                    ctx.shadowBlur = 0;
                }

                ctx.fill();
                ctx.shadowBlur = 0;

                // Border
                ctx.strokeStyle = 'rgba(255,255,255,0.3)';
                ctx.lineWidth = 1.5;
                ctx.stroke();
            });
        }

        function animate() {
            if (!canvas.isConnected) return;
            if (phase === 'tracking' || phase === 'highlight') {
                updateBalls();
            }
            draw();
            animFrame = requestAnimationFrame(animate);
        }

        function startRound() {
            if (round >= totalRounds) {
                cancelAnimationFrame(animFrame);
                const time = Math.round((Date.now() - startTime) / 1000);
                const score = Math.min(100, Math.round((totalCorrect / (totalRounds * config.targets)) * 100));
                return onComplete({
                    score,
                    correct: totalCorrect,
                    total: totalRounds * config.targets,
                    time,
                    detail: `${totalCorrect}/${totalRounds * config.targets} bolas rastreadas`
                });
            }

            round++;
            container.querySelector('#mot-round').textContent = round;
            const statusEl = container.querySelector('#mot-status');

            initBalls();
            phase = 'highlight';
            statusEl.textContent = `Memorize as ${config.targets} bolas destacadas...`;

            // Highlight for 2 seconds
            utils.registerTimer(setTimeout(() => {
                phase = 'tracking';
                statusEl.textContent = 'Rastreie as bolas com os olhos...';

                // Track for configured time
                utils.registerTimer(setTimeout(() => {
                    phase = 'select';
                    // Stop balls
                    balls.forEach(b => { b.vx = 0; b.vy = 0; });
                    statusEl.textContent = `Toque nas ${config.targets} bolas que eram alvo`;
                    draw();
                }, config.trackTime));
            }, 2000));
        }

        // Handle selection on canvas
        canvas.addEventListener('click', (e) => {
            if (phase !== 'select') return;

            const rect = canvas.getBoundingClientRect();
            const x = (e.clientX - rect.left);
            const y = (e.clientY - rect.top);

            balls.forEach((b, i) => {
                if (Math.hypot(b.x - x, b.y - y) < BALL_R * 1.8) {
                    if (selectedBalls.has(i)) {
                        selectedBalls.delete(i);
                    } else {
                        selectedBalls.add(i);
                    }
                    draw();
                }
            });

            if (selectedBalls.size >= config.targets) {
                // Check answers
                let roundCorrect = 0;
                selectedBalls.forEach(i => {
                    if (targetIndices.includes(i)) roundCorrect++;
                });

                totalCorrect += roundCorrect;
                totalTargets += config.targets;
                container.querySelector('#mot-correct').textContent = totalCorrect;

                // Show results briefly
                const statusEl = container.querySelector('#mot-status');
                statusEl.textContent = `${roundCorrect}/${config.targets} corretas!`;
                statusEl.style.color = roundCorrect >= config.targets * 0.7 ? 'var(--green-400)' : 'var(--amber-400)';

                // Highlight correct answers
                phase = 'reveal';
                balls.forEach((b, i) => {
                    // will be drawn in next frame
                });

                // Show which were correct on canvas
                ctx.clearRect(0, 0, W, H);
                balls.forEach((b, i) => {
                    ctx.beginPath();
                    ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);
                    if (targetIndices.includes(i)) {
                        ctx.fillStyle = selectedBalls.has(i) ? '#22c55e' : '#ef4444';
                    } else {
                        ctx.fillStyle = selectedBalls.has(i) ? '#f59e0b' : 'rgba(255,255,255,0.15)';
                    }
                    ctx.fill();
                    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
                    ctx.lineWidth = 1.5;
                    ctx.stroke();
                });

                utils.registerTimer(setTimeout(() => {
                    statusEl.style.color = 'var(--text-secondary)';
                    startRound();
                }, 1500));
            }
        });

        // Handle touch for mobile
        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent('click', {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            canvas.dispatchEvent(mouseEvent);
        }, { passive: false });

        // Start animation and first round
        animate();
        utils.registerTimer(setTimeout(() => startRound(), 500));
    }
};
