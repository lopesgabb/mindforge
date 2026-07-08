/**
 * MindForge - Dashboard & Charts
 */
import * as Storage from '../data/storage.js';

/**
 * Draw radar chart on canvas
 */
export async function drawRadarChart(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    const size = canvas.parentElement.clientWidth;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const radius = size * 0.35;
    const labels = ['Memória', 'Velocidade', 'Atenção', 'Raciocínio', 'Físico', 'Musical'];
    const stats = await Storage.getCategoryStats();
    const allScores = await Storage.getAllScores();

    const AXIS_EXERCISES = {
        memoria:    ['memory-cards', 'sequence-recall', 'number-memory', 'dual-nback'],
        velocidade: ['speed-math', 'quick-match', 'reaction-time', 'ufov-training'],
        atencao:    ['stroop-test', 'focus-finder', 'schulte-table', 'mot-tracking'],
        raciocinio: ['number-sequence', 'pattern-matrix', 'word-analogy',
                     'odd-one-out', 'visual-sequence', 'color-pattern'],
        musical:    ['rhythm-challenge', 'melody-memory']
    };

    function avgByExercise(ids, extraCats = []) {
        let total = 0, count = 0;
        ids.forEach(id => {
            (allScores[id] || []).forEach(s => {
                const v = Number(s.score);
                if (Number.isFinite(v)) { total += v; count++; }
            });
        });
        extraCats.forEach(c => {
            const s = stats[c];
            if (s && s.count > 0) { total += s.totalScore; count += s.count; }
        });
        return count > 0 ? Math.min(100, Math.round(total / count)) : 0;
    }

    // Aggregate scores across categories into 6 axes
    function avg(cats) {
        let total = 0, count = 0;
        cats.forEach(c => {
            const s = stats[c];
            if (s && s.count > 0) { total += s.totalScore; count += s.count; }
        });
        return count > 0 ? Math.min(100, Math.round(total / count)) : 0;
    }

    const values = [
        avgByExercise(AXIS_EXERCISES.memoria),                      // Memória + N-Back
        avgByExercise(AXIS_EXERCISES.velocidade),                   // Velocidade + UFOV
        avgByExercise(AXIS_EXERCISES.atencao, ['mindfulness']),     // Atenção + MOT + mindfulness
        avgByExercise(AXIS_EXERCISES.raciocinio),                   // Raciocínio
        avg(['physical']),                                          // Condicionamento Físico
        avgByExercise(AXIS_EXERCISES.musical)                       // Percepção Musical
    ];

        const numAxes = 6;
        const angleStep = (Math.PI * 2) / numAxes;
        const startAngle = -Math.PI / 2; // Start from top

        // Draw background rings
        for (let ring = 1; ring <= 4; ring++) {
            const r = (radius / 4) * ring;
            ctx.beginPath();
            for (let i = 0; i <= numAxes; i++) {
                const angle = startAngle + i * angleStep;
                const x = cx + r * Math.cos(angle);
                const y = cy + r * Math.sin(angle);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        // Draw axes
        for (let i = 0; i < numAxes; i++) {
            const angle = startAngle + i * angleStep;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        // Draw data polygon
        ctx.beginPath();
        for (let i = 0; i <= numAxes; i++) {
            const idx = i % numAxes;
            const angle = startAngle + idx * angleStep;
            const r = (values[idx] / 100) * radius;
            const x = cx + r * Math.cos(angle);
            const y = cy + r * Math.sin(angle);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();

        // Gradient fill
        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        gradient.addColorStop(0, 'rgba(139, 92, 246, 0.3)');
        gradient.addColorStop(1, 'rgba(6, 182, 212, 0.1)');
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.8)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw data points
        for (let i = 0; i < numAxes; i++) {
            const angle = startAngle + i * angleStep;
            const r = (values[i] / 100) * radius;
            const x = cx + r * Math.cos(angle);
            const y = cy + r * Math.sin(angle);

            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#8b5cf6';
            ctx.fill();
            ctx.strokeStyle = '#a78bfa';
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        // Draw labels
        ctx.fillStyle = '#a0a0c0';
        ctx.font = '13px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let i = 0; i < numAxes; i++) {
            const angle = startAngle + i * angleStep;
            const labelR = radius + 28;
            const x = cx + labelR * Math.cos(angle);
            const y = cy + labelR * Math.sin(angle);
            ctx.fillText(labels[i], x, y);

            // Show value
            ctx.fillStyle = '#f0f0ff';
            ctx.font = 'bold 12px Outfit, sans-serif';
            ctx.fillText(values[i], x, y + 16);
            ctx.fillStyle = '#a0a0c0';
            ctx.font = '13px Inter, sans-serif';
        }
    }

    /**
     * Generate streak calendar HTML (last 28 days)
     */
export async function renderStreakCalendar() {
    const dailyData = await Storage.getAllDailyData();
    const today = new Date();
    const days = [];

    for (let i = 27; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = Storage.getDateString(d); // synchronous
        const played = dailyData[dateStr] && dailyData[dateStr].completed;
        const isToday = i === 0;
        days.push(`<div class="cal-day ${played ? 'played' : ''} ${isToday ? 'today' : ''}" title="${dateStr}"></div>`);
    }

    return days.join('');
}

/**
 * Get general statistics
 */
export async function getStats() {
    const genStats = await Storage.getGeneralStats();
    const streak = await Storage.getStreak();
    const profile = await Storage.getProfile() || { xp: 0 };

    return {
        totalExercises: genStats.totalExercises,
        totalTime: genStats.totalTime,
        accuracy: genStats.totalQuestions > 0
            ? Math.round((genStats.totalCorrect / genStats.totalQuestions) * 100)
            : 0,
        currentStreak: streak.current,
        bestStreak: streak.best,
        totalXP: profile.xp || 0
    };
}
