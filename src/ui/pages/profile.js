/**
 * MindForge - Profile & Dashboard Page
 */
import * as Storage from '../../data/storage.js';
import * as Levels from '../../core/levels.js';
import * as Dashboard from '../dashboard.js';
import * as Audio from '../../core/audio.js';
import { escapeHTML, showConfirmModal, showTextInputModal } from '../modals.js';
import { DISCLAIMER, getAllExercises, formatDuration } from '../categories.js';

export async function renderDashboard(container) {
    // Redirect to profile which includes dashboard
    await renderProfile(container);
}

export async function renderProfile(container) {
    const profile = await Storage.getProfile() || { name: 'Jogador', xp: 0, created: new Date().toISOString() };
    const levelInfo = Levels.getLevelForXP(profile.xp);
    const progress = Levels.getProgress(profile.xp);
    const nextLevel = Levels.getNextLevel(profile.xp);
    const stats = await Dashboard.getStats();
    const streak = await Storage.getStreak();
    const streakCalendar = await Dashboard.renderStreakCalendar();
    const settings = await Storage.getSettings();
    const allScores = await Storage.getAllScores();
    const exerciseMeta = Object.fromEntries(getAllExercises().map(e => [e.id, e]));
    const history = Object.entries(allScores)
        .filter(([id, scores]) => exerciseMeta[id] && scores.length > 0)
        .map(([id, scores]) => ({
            id,
            name: exerciseMeta[id].name,
            icon: exerciseMeta[id].icon,
            count: scores.length,
            best: Math.max(...scores.map(s => Number(s.score) || 0)),
            last10: scores.slice(-10).map(s => Math.max(0, Math.min(100, Number(s.score) || 0)))
        }))
        .sort((a, b) => b.count - a.count);

    // Fetch stats for achievements
    const genStats = await Storage.getGeneralStats();
    const categoryStats = await Storage.getCategoryStats();

    // Fetch all sessions to calculate cognitive growth and daily XP
    const allSessions = [];
    Object.values(allScores).forEach(list => allSessions.push(...list));
    allSessions.sort((a, b) => new Date(a.date) - new Date(b.date));

    // Calculate Cognitive Growth (first 5 vs last 5)
    let improvementRate = 0;
    if (allSessions.length >= 5) {
        const first5 = allSessions.slice(0, 5);
        const last5 = allSessions.slice(-5);
        const firstAvg = first5.reduce((sum, s) => sum + (s.score || 0), 0) / first5.length;
        const lastAvg = last5.reduce((sum, s) => sum + (s.score || 0), 0) / last5.length;
        improvementRate = firstAvg > 0 ? Math.round(((lastAvg - firstAvg) / firstAvg) * 100) : 0;
    }

    // Calculate daily XP for the last 7 days
    const last7Days = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = Storage.getDateString(d);
        const dayLabel = d.toLocaleDateString('pt-BR', { weekday: 'short' }).slice(0, 3).toUpperCase();
        last7Days.push({ dateStr, dayLabel, xp: 0 });
    }

    // Accumulate XP from sessions
    allSessions.forEach(session => {
        const sessionDate = session.date.split('T')[0];
        const dayObj = last7Days.find(day => day.dateStr === sessionDate);
        if (dayObj) {
            const xp = Levels.calculateXP(session.score, session.difficulty || 1, false);
            dayObj.xp += xp;
        }
    });

    // Accumulate XP from daily completed challenges
    const dailyData = await Storage.getAllDailyData();
    for (const [dateStr, daily] of Object.entries(dailyData)) {
        const dayObj = last7Days.find(day => day.dateStr === dateStr);
        if (dayObj) {
            if (daily.completed) {
                dayObj.xp += 50; // Daily challenge completed bonus
            }
        }
    }

    // Calculate height percentages for the weekly chart
    const maxXP = Math.max(...last7Days.map(d => d.xp), 50);
    last7Days.forEach(day => {
        day.percent = Math.round((day.xp / maxXP) * 80); // Max 80px height
    });

    // Check achievements
    const hasBestScore = (cat, val) => categoryStats[cat] && categoryStats[cat].bestScore >= val;
    const achievements = [
        {
            name: "Pioneiro",
            desc: "Completou sua primeira sessão de treinamento mental no MindForge.",
            icon: "ph-flag-banner",
            unlocked: genStats.totalExercises >= 1
        },
        {
            name: "Hábito de Aço",
            desc: "Atingiu um recorde de sequência de treino de 7 dias ou mais.",
            icon: "ph-shield-check",
            unlocked: streak.best >= 7
        },
        {
            name: "Super Cérebro",
            desc: "Pontuação de 90+ em qualquer exercício de Memória ou Lógica.",
            icon: "ph-brain",
            unlocked: hasBestScore('memory', 90) || hasBestScore('logic', 90) || hasBestScore('patterns', 90)
        },
        {
            name: "Foco Implacável",
            desc: "Pontuação de 90+ em qualquer exercício de Foco ou Atenção.",
            icon: "ph-target",
            unlocked: hasBestScore('attention', 90)
        },
        {
            name: "Monge Digital",
            desc: "Completou 5 ou mais sessões de respiração guiada.",
            icon: "ph-flower-lotus",
            unlocked: (categoryStats.mindfulness && categoryStats.mindfulness.count >= 5)
        },
        {
            name: "Atleta Mental",
            desc: "Completou 5 ou mais treinos físicos/HIIT.",
            icon: "ph-barbell",
            unlocked: (categoryStats.physical && categoryStats.physical.count >= 5)
        }
    ];

    container.innerHTML = `
        <div class="profile-header" style="animation: fadeInUp 0.4s ease;">
            <div class="profile-avatar">${levelInfo.icon}</div>
            <div class="profile-name">${escapeHTML(profile.name)}</div>
            <div class="profile-level">${levelInfo.icon} ${levelInfo.name} — Nível ${levelInfo.level}</div>
        </div>

        <div class="level-card" style="animation: fadeInUp 0.5s ease;">
            <div class="level-header">
                <div class="level-info">
                    <span class="level-icon">${levelInfo.icon}</span>
                    <span class="level-name">Nível ${levelInfo.level}</span>
                </div>
                <span class="level-xp">${profile.xp} XP</span>
            </div>
            <div class="progress-bar" style="height: 10px;">
                <div class="progress-fill" style="width: ${progress.percent}%;"></div>
            </div>
            ${nextLevel ? `
                <div style="display: flex; justify-content: space-between; margin-top: 8px;">
                    <span style="font-size: var(--fs-xs); color: var(--text-muted);">${progress.currentXP}/${progress.neededXP} XP</span>
                    <span style="font-size: var(--fs-xs); color: var(--text-muted);">Próximo: ${nextLevel.icon} ${nextLevel.name}</span>
                </div>
            ` : '<p style="text-align: center; color: var(--amber-400); margin-top: 8px;"><i class="ph ph-trophy"></i> Nível Máximo!</p>'}
        </div>

        <div class="stat-row" style="animation: fadeInUp 0.55s ease;">
            <div class="stat-card">
                <div class="stat-value" style="color: var(--violet-400);">${stats.totalExercises}</div>
                <div class="stat-label">Exercícios</div>
            </div>
            <div class="stat-card">
                <div class="stat-value" style="color: var(--cyan-400);">${stats.accuracy}%</div>
                <div class="stat-label">Precisão</div>
            </div>
            <div class="stat-card">
                <div class="stat-value" style="color: var(--amber-400);"><i class="ph ph-fire"></i> ${stats.currentStreak}</div>
                <div class="stat-label">Sequência</div>
            </div>
            <div class="stat-card">
                <div class="stat-value" style="color: var(--green-400);">${formatDuration(stats.totalTime)}</div>
                <div class="stat-label">Tempo total</div>
            </div>
        </div>

        <h3 class="section-title" style="animation: fadeInUp 0.6s ease;">Habilidades</h3>
        <div class="glass-card" style="margin-bottom: var(--sp-xl); animation: fadeInUp 0.65s ease;">
            <div class="radar-container">
                <canvas id="radar-chart" class="radar-canvas"></canvas>
            </div>
        </div>

        <h3 class="section-title" style="animation: fadeInUp 0.7s ease;">Evolução Semanal</h3>
        <div class="glass-card" style="margin-bottom: var(--sp-xl); animation: fadeInUp 0.72s ease;">
            <div style="display: flex; justify-content: space-between; margin-bottom: var(--sp-md);">
                <span style="font-size: var(--fs-xs); color: var(--text-muted);">XP diário nos últimos 7 dias</span>
                <span style="font-size: var(--fs-xs); color: ${improvementRate > 0 ? 'var(--green-400)' : 'var(--text-muted)'}; font-weight: 600;">
                    ${improvementRate > 0 ? `<i class="ph ph-trend-up"></i> +${improvementRate}% de evolução` : 'Desempenho estável'}
                </span>
            </div>
            <div class="xp-chart" style="display: flex; justify-content: space-between; align-items: flex-end; height: 100px; padding: 0 var(--sp-sm) var(--sp-xs);">
                ${last7Days.map(day => `
                    <div style="display: flex; flex-direction: column; align-items: center; flex: 1;">
                        <span style="font-size: 9px; color: var(--text-muted); margin-bottom: 4px; font-weight: 600;">${day.xp}</span>
                        <div class="xp-bar" style="width: 16px; height: ${day.percent}px; background: linear-gradient(to top, var(--violet-600), var(--cyan-400)); border-radius: 4px; transition: height 0.5s ease;" title="${day.xp} XP"></div>
                        <span style="font-size: 10px; color: var(--text-secondary); margin-top: 8px; font-weight: 500;">${day.dayLabel}</span>
                    </div>
                `).join('')}
            </div>
        </div>

        <h3 class="section-title" style="animation: fadeInUp 0.74s ease;">Calendário de Atividade</h3>
        <div class="glass-card" style="margin-bottom: var(--sp-xl); animation: fadeInUp 0.76s ease;">
            <div style="display: flex; justify-content: space-between; margin-bottom: var(--sp-sm);">
                <span style="font-size: var(--fs-xs); color: var(--text-muted);">Últimos 28 dias</span>
                <span style="font-size: var(--fs-xs); color: var(--text-muted);">Recorde: ${stats.bestStreak} dias</span>
            </div>
            <div class="streak-calendar">${streakCalendar}</div>
        </div>

        <h3 class="section-title" style="animation: fadeInUp 0.78s ease;">Conquistas</h3>
        <div class="achievements-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--sp-sm); margin-bottom: var(--sp-xl); animation: fadeInUp 0.8s ease;">
            ${achievements.map(a => `
                <div class="badge-card ${a.unlocked ? 'unlocked' : 'locked'}" style="
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    text-align: center;
                    padding: var(--sp-md) var(--sp-xs);
                    background: ${a.unlocked ? 'rgba(139, 92, 246, 0.08)' : 'rgba(255, 255, 255, 0.02)'};
                    border: 1px solid ${a.unlocked ? 'rgba(139, 92, 246, 0.25)' : 'rgba(255, 255, 255, 0.05)'};
                    border-radius: var(--br-md);
                    opacity: ${a.unlocked ? 1 : 0.45};
                    transition: all 0.3s ease;
                " title="${a.desc}">
                    <div style="font-size: 1.8rem; color: ${a.unlocked ? 'var(--amber-400)' : 'var(--text-muted)'}; margin-bottom: 4px;">
                        <i class="ph-fill ${a.icon}"></i>
                    </div>
                    <div style="font-size: 10px; font-weight: 700; color: ${a.unlocked ? 'var(--text-primary)' : 'var(--text-muted)'}; line-height: 1.2;">
                        ${a.name}
                    </div>
                </div>
            `).join('')}
        </div>

        ${history.length > 0 ? `
            <h3 class="section-title" style="animation: fadeInUp 0.82s ease;">Histórico por Exercício</h3>
            <div class="glass-card" style="margin-bottom: var(--sp-xl); animation: fadeInUp 0.84s ease;">
                <div style="display:flex; flex-direction:column; gap: var(--sp-md);">
                    ${history.map(h => `
                        <div style="display:flex; align-items:center; gap: var(--sp-md);">
                            <span style="font-size:1.3rem; flex-shrink:0;">${h.icon}</span>
                            <div style="flex:1; min-width:0;">
                                <div style="font-size:var(--fs-sm); font-weight:600;">${h.name}</div>
                                <div style="font-size:var(--fs-xs); color:var(--text-muted);">${h.count} sessõe${h.count !== 1 ? 's' : ''} • Melhor: ${h.best}</div>
                            </div>
                            <div style="display:flex; align-items:flex-end; gap:2px; height:28px; flex-shrink:0;">
                                ${h.last10.map(s => `<div style="width:5px; height:${Math.max(8, s)}%; background:${s >= 70 ? 'var(--green-400)' : s >= 40 ? 'var(--amber-400)' : 'var(--red-400)'}; border-radius:1px;"></div>`).join('')}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        ` : ''}

        <div style="animation: fadeInUp 0.86s ease;">
            <button class="btn btn-secondary btn-block" id="sound-btn" style="margin-bottom: var(--sp-sm);">
                ${settings.sound === false ? '<i class="ph ph-speaker-slash"></i> Som: Desligado' : '<i class="ph ph-speaker-high"></i> Som: Ligado'}
            </button>
            <button class="btn btn-secondary btn-block" id="rename-btn" style="margin-bottom: var(--sp-sm);"><i class="ph ph-pencil-simple"></i> Alterar Nome</button>
            <button class="btn btn-ghost btn-block" id="export-btn" style="margin-bottom: var(--sp-sm);"><i class="ph ph-package"></i> Exportar Dados</button>
            <button class="btn btn-ghost btn-block" id="import-btn" style="margin-bottom: var(--sp-sm);"><i class="ph ph-upload-simple"></i> Importar Dados</button>
            <button class="btn btn-danger btn-block" id="reset-btn"><i class="ph ph-trash"></i> Resetar Tudo</button>
        </div>

        <div class="disclaimer-text">${DISCLAIMER}</div>
    `;

    setTimeout(() => Dashboard.drawRadarChart('radar-chart'), 100);

    container.querySelector('#sound-btn').addEventListener('click', async () => {
        const current = await Storage.getSettings();
        const next = current.sound === false;   // toggling back on?
        await Storage.updateSettings({ sound: next });
        Audio.setMuted(!next);
        await renderProfile(container);
    });

    container.querySelector('#rename-btn').addEventListener('click', async () => {
        const newName = await showTextInputModal({
            title: 'Alterar nome',
            label: 'Como podemos te chamar?',
            value: profile.name,
            confirmText: 'Salvar'
        });
        if (newName && newName.trim()) {
            await Storage.updateProfile({ name: newName.trim().slice(0, 40) });
            await renderProfile(container);
        }
    });

    container.querySelector('#export-btn').addEventListener('click', async () => {
        const data = await Storage.exportData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mindforge_backup_${Storage.getToday()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    });

    container.querySelector('#import-btn').addEventListener('click', async () => {
        const confirmed = await showConfirmModal({
            title: 'Importar dados',
            message: 'Os dados do arquivo serão mesclados com o progresso atual deste dispositivo. Registros com a mesma data ou ID serão sobrescritos.',
            confirmText: 'Escolher arquivo'
        });
        if (!confirmed) return;

        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'application/json,.json';
        fileInput.addEventListener('change', async () => {
            const file = fileInput.files[0];
            if (!file) return;
            try {
                const text = await file.text();
                const data = JSON.parse(text);
                await Storage.importData(data);
                location.reload();
            } catch (error) {
                console.error('Import failed', error);
                await showConfirmModal({
                    title: 'Falha na importação',
                    message: 'O arquivo não é um backup válido do MindForge.',
                    confirmText: 'OK'
                });
            }
        });
        fileInput.click();
    });

    container.querySelector('#reset-btn').addEventListener('click', async () => {
        const confirmed = await showConfirmModal({
            title: 'Resetar dados',
            message: 'Isso apagará permanentemente todo o seu progresso, histórico e configurações deste dispositivo.',
            confirmText: 'Resetar tudo',
            danger: true
        });
        if (confirmed) {
            await Storage.clearAll();
            location.reload();
        }
    });
}
