/**
 * Mentis: progresso (cargas, semana, láureas) e perfil (nome, som, dados)
 */
import * as Storage from '../../data/storage.js';
import * as Levels from '../../core/levels.js';
import * as Dashboard from '../dashboard.js';
import * as Audio from '../../core/audio.js';
import { escapeHTML, showConfirmModal, showTextInputModal } from '../modals.js';
import { CATEGORIES, DISCLAIMER, getAllExercises, formatDuration } from '../categories.js';
import { CATALOG as Exercises } from '../../exercises/catalog.js';
import { DEFAULT_LEVEL, MAX_LEVEL } from '../../training/load.js';
import { toRoman } from '../roman.js';

function weekXP(allSessions, dailyData) {
    const days = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        days.push({
            dateStr: Storage.getDateString(d),
            label: d.toLocaleDateString('pt-BR', { weekday: 'short' }).slice(0, 3).toUpperCase(),
            xp: 0
        });
    }
    const byDate = Object.fromEntries(days.map(day => [day.dateStr, day]));
    allSessions.forEach(session => {
        const day = byDate[Storage.getDateString(new Date(session.date))];
        if (day) day.xp += Levels.calculateXP(session.score, session.difficulty || 1, false);
    });
    Object.entries(dailyData).forEach(([dateStr, daily]) => {
        if (byDate[dateStr] && daily.completed) byDate[dateStr].xp += 50;
    });
    const max = Math.max(50, ...days.map(day => day.xp));
    days.forEach(day => { day.percent = Math.round((day.xp / max) * 100); });
    return days;
}

export async function renderDashboard(container) {
    const profile = await Storage.getProfile() || { name: '', xp: 0 };
    const levelInfo = Levels.getLevelForXP(profile.xp);
    const progress = Levels.getProgress(profile.xp);
    const nextLevel = Levels.getNextLevel(profile.xp);
    const stats = await Dashboard.getStats();
    const streakCalendar = await Dashboard.renderStreakCalendar();
    const allScores = await Storage.getAllScores();
    const loads = await Storage.getLoads();
    const genStats = await Storage.getGeneralStats();
    const categoryStats = await Storage.getCategoryStats();
    const streak = await Storage.getStreak();
    const dailyData = await Storage.getAllDailyData();

    const allSessions = Object.values(allScores).flat().filter(s => s && s.date);
    const week = weekXP(allSessions, dailyData);

    const areas = Object.entries(CATEGORIES)
        .filter(([key]) => (Exercises[key] || []).length > 0)
        .map(([key, cat]) => {
            const list = Exercises[key];
            const levels = list.map(ex => loads[ex.id]?.level ?? DEFAULT_LEVEL);
            const recent = list.flatMap(ex => (allScores[ex.id] || []).slice(-5)).map(s => Number(s.score) || 0);
            return {
                key, name: cat.name, word: cat.word,
                load: Math.round(levels.reduce((a, b) => a + b, 0) / levels.length),
                sessions: list.reduce((n, ex) => n + (allScores[ex.id] || []).length, 0),
                recent: recent.length ? Math.round(recent.reduce((a, b) => a + b, 0) / recent.length) : null
            };
        });

    const exerciseMeta = Object.fromEntries(getAllExercises().map(e => [e.id, e]));
    const history = Object.entries(allScores)
        .filter(([id, scores]) => exerciseMeta[id] && scores.length > 0)
        .map(([id, scores]) => ({
            name: exerciseMeta[id].name,
            count: scores.length,
            load: loads[id]?.level ?? DEFAULT_LEVEL,
            last10: scores.slice(-10).map(s => Math.max(0, Math.min(100, Number(s.score) || 0)))
        }))
        .sort((a, b) => b.count - a.count);

    const hasBestScore = (cat, val) => categoryStats[cat] && categoryStats[cat].bestScore >= val;
    const laurels = [
        { name: 'Primeiro passo', desc: 'Fez a primeira série.', unlocked: genStats.totalExercises >= 1 },
        { name: 'Sete dias', desc: 'Treinou sete dias seguidos.', unlocked: streak.best >= 7 },
        { name: 'Memória de ferro', desc: 'Fez 90 ou mais em memória, lógica ou padrões.', unlocked: hasBestScore('memory', 90) || hasBestScore('logic', 90) || hasBestScore('patterns', 90) },
        { name: 'Olhar atento', desc: 'Fez 90 ou mais em atenção.', unlocked: hasBestScore('attention', 90) },
        { name: 'Fôlego', desc: 'Fez cinco sessões de respiração.', unlocked: categoryStats.mindfulness?.count >= 5 },
        { name: 'Corpo em dia', desc: 'Fez cinco treinos intervalados.', unlocked: categoryStats.physical?.count >= 5 }
    ];
    const won = laurels.filter(l => l.unlocked).length;

    container.innerHTML = `
        <header class="agora-head">
            <div class="eyebrow">Progresso · ${profile.xp} XP</div>
            <h1 class="agora-h1">${levelInfo.name}</h1>
            ${nextLevel ? `
                <div class="agora-meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress.percent}" aria-label="Até ${nextLevel.name}">
                    <span style="width: ${progress.percent}%"></span>
                </div>
                <p class="agora-meter-note">Faltam ${Math.max(0, progress.neededXP - progress.currentXP)} XP para ${nextLevel.name}.</p>
            ` : '<p class="agora-lead">Você chegou ao topo da escada.</p>'}
        </header>

        <dl class="agora-figures">
            <div><dt>Séries feitas</dt><dd>${stats.totalExercises}</dd></div>
            <div><dt>Dias seguidos</dt><dd>${stats.currentStreak}</dd></div>
            <div><dt>Acertos</dt><dd>${stats.accuracy}<small>%</small></dd></div>
            <div><dt>Tempo de treino</dt><dd>${formatDuration(stats.totalTime)}</dd></div>
        </dl>

        <div class="grega" aria-hidden="true"></div>
        <h2 class="agora-section">Carga por área</h2>
        <p class="agora-lead">A carga vai de I a ${toRoman(MAX_LEVEL)}. Ela mostra até onde cada área já aguenta.</p>
        <ol class="agora-loads">
            ${areas.map(a => `
                <li>
                    <div class="agora-loads-top">
                        <span class="name">${a.name} <i class="word">${a.word}</i></span>
                        <span class="value">${toRoman(a.load)}</span>
                    </div>
                    <div class="agora-meter thin"><span style="width: ${Math.round((a.load / MAX_LEVEL) * 100)}%"></span></div>
                    <div class="agora-loads-meta">${a.sessions} ${a.sessions === 1 ? 'série' : 'séries'}${a.recent !== null ? ` · média recente ${a.recent}` : ''}</div>
                </li>
            `).join('')}
        </ol>

        <h2 class="agora-section">Esta semana</h2>
        <div class="agora-columns" role="img" aria-label="XP por dia nos últimos sete dias: ${week.map(d => `${d.label} ${d.xp}`).join(', ')}">
            ${week.map(day => `
                <div class="col">
                    <span class="xp">${day.xp || ''}</span>
                    <span class="bar" style="height: ${Math.max(day.xp ? 6 : 2, day.percent)}%"></span>
                    <span class="day">${day.label}</span>
                </div>
            `).join('')}
        </div>

        <h2 class="agora-section">Últimos 28 dias</h2>
        <p class="agora-meter-note">Cada quadrado cheio é um treino do dia completo. Recorde: ${stats.bestStreak} ${stats.bestStreak === 1 ? 'dia' : 'dias'} seguidos.</p>
        <div class="streak-calendar">${streakCalendar}</div>

        <h2 class="agora-section">Láureas <span class="agora-count">${won} de ${laurels.length}</span></h2>
        <ul class="agora-laurels">
            ${laurels.map(l => `
                <li class="${l.unlocked ? 'won' : ''}">
                    <span class="mark" aria-hidden="true">${l.unlocked ? '✦' : '·'}</span>
                    <span class="name">${l.name}</span>
                    <span class="desc">${l.desc}</span>
                    <span class="sr-only">${l.unlocked ? 'Conquistada' : 'Ainda não'}</span>
                </li>
            `).join('')}
        </ul>

        ${history.length > 0 ? `
            <h2 class="agora-section">Por exercício</h2>
            <ol class="agora-history">
                ${history.map(h => `
                    <li>
                        <span class="name">${h.name}</span>
                        <span class="meta">CARGA ${toRoman(h.load)} · ${h.count}×</span>
                        <span class="spark" aria-hidden="true">${h.last10.map(s => `<i style="height:${Math.max(8, s)}%"></i>`).join('')}</span>
                    </li>
                `).join('')}
            </ol>
        ` : ''}

        <p class="disclaimer-text">${DISCLAIMER}</p>
    `;
}

export async function renderProfile(container) {
    const profile = await Storage.getProfile() || { name: '', xp: 0, created: new Date().toISOString() };
    const settings = await Storage.getSettings();
    const since = profile.created ? new Date(profile.created).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) : '';

    container.innerHTML = `
        <header class="agora-head">
            <div class="eyebrow">Perfil${since ? ` · desde ${since}` : ''}</div>
            <h1 class="agora-h1">${escapeHTML(profile.name || 'Sem nome')}</h1>
        </header>
        <div class="grega" aria-hidden="true"></div>

        <h2 class="agora-section">Preferências</h2>
        <div class="agora-settings">
            <button class="agora-setting" id="sound-btn" aria-pressed="${settings.sound !== false}">
                <span>Som dos exercícios</span><span class="state">${settings.sound === false ? 'Desligado' : 'Ligado'}</span>
            </button>
            <button class="agora-setting" id="rename-btn">
                <span>Mudar o nome</span><span class="state">→</span>
            </button>
        </div>

        <h2 class="agora-section">Seus dados</h2>
        <p class="agora-lead">Tudo fica neste aparelho. Nada é enviado para servidor nenhum. Faça uma cópia de vez em quando para não perder o progresso.</p>
        <div class="agora-settings">
            <button class="agora-setting" id="export-btn"><span>Baixar uma cópia</span><span class="state">.json</span></button>
            <button class="agora-setting" id="import-btn"><span>Restaurar de uma cópia</span><span class="state">→</span></button>
            <button class="agora-setting danger" id="reset-btn"><span>Apagar tudo</span><span class="state">→</span></button>
        </div>

        <p class="site-links"><a href="sobre/">Como funciona</a> · <a href="exercicios/">Exercícios</a> · <a href="privacidade/">Privacidade</a></p>
        <p class="disclaimer-text">${DISCLAIMER}</p>
    `;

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
        a.download = `mentis-backup-${Storage.getToday()}.json`;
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
                if (file.size > 5 * 1024 * 1024) throw new Error('Arquivo grande demais para um backup.');
                const text = await file.text();
                const data = JSON.parse(text);
                await Storage.importData(data);
                location.reload();
            } catch (error) {
                console.error('Import failed', error);
                await showConfirmModal({
                    title: 'Falha na importação',
                    message: 'O arquivo não é um backup válido do Mentis.',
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
