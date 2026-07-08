/**
 * MindForge - Home Page
 */
import * as Storage from '../../data/storage.js';
import * as Levels from '../../core/levels.js';
import * as Daily from '../../core/daily.js';
import { escapeHTML } from '../modals.js';
import { DISCLAIMER } from '../categories.js';

export async function renderHome(container) {
    const profile = await Storage.getProfile() || { name: 'Jogador', xp: 0 };
    const streak = await Storage.getStreak();
    const levelInfo = Levels.getLevelForXP(profile.xp);
    const progress = Levels.getProgress(profile.xp);
    const isCompleted = await Daily.isTodayCompleted();

    const hour = new Date().getHours();
    let greeting = 'Boa noite';
    if (hour < 12) greeting = 'Bom dia';
    else if (hour < 18) greeting = 'Boa tarde';

    container.innerHTML = `
        <div class="home-greeting" style="animation: fadeInUp 0.4s ease;">
            <h1>${greeting}, <span class="greeting-name">${escapeHTML(profile.name)}</span>!</h1>
            <p>${levelInfo.icon} ${levelInfo.name} — Nível ${levelInfo.level}</p>
        </div>

        ${streak.current > 0 ? `
            <div class="streak-banner" style="animation: fadeInUp 0.5s ease;">
                <div class="streak-fire"><i class="ph ph-fire"></i></div>
                <div>
                    <div class="streak-count">${streak.current} dia${streak.current !== 1 ? 's' : ''}</div>
                    <div class="streak-text">de sequência${streak.best > streak.current ? ` • Recorde: ${streak.best}` : ''}</div>
                </div>
            </div>
        ` : ''}

        <div class="level-card" style="animation: fadeInUp 0.55s ease;">
            <div class="level-header">
                <div class="level-info">
                    <span class="level-icon">${levelInfo.icon}</span>
                    <span class="level-name">${levelInfo.name}</span>
                </div>
                <span class="level-xp">${profile.xp} XP</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${progress.percent}%;"></div>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 6px;">
                <span style="font-size: var(--fs-xs); color: var(--text-muted);">${progress.currentXP}/${progress.neededXP} XP</span>
                <span style="font-size: var(--fs-xs); color: var(--text-muted);">${progress.percent}%</span>
            </div>
        </div>

        <div class="daily-cta" data-nav="#daily" style="animation: fadeInUp 0.6s ease;">
            <div style="font-size: 2.5rem; margin-bottom: var(--sp-sm);">
                ${isCompleted ? '<i class="ph ph-check-circle"></i>' : '<i class="ph ph-calendar-blank"></i>'}
            </div>
            <h3>${isCompleted ? 'Desafio Diário Completo!' : 'Desafio Diário'}</h3>
            <p>${isCompleted ? 'Volte amanhã para mais' : '5 exercícios para treinar todas as áreas'}</p>
            ${!isCompleted ? '<span class="btn btn-primary">Começar →</span>' : ''}
        </div>

        <h2 class="section-title" style="animation: fadeInUp 0.65s ease;">Acesso Rápido</h2>
        <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap: var(--sp-sm); margin-bottom: var(--sp-xl); animation: fadeInUp 0.7s ease;">
            <div class="stat-card" data-nav="#train" style="cursor:pointer">
                <div style="font-size:1.5rem; margin-bottom:4px;"><i class="ph ph-brain"></i></div>
                <div class="stat-label">Treinar</div>
            </div>
            <div class="stat-card" data-nav="#body" style="cursor:pointer">
                <div style="font-size:1.5rem; margin-bottom:4px;"><i class="ph ph-barbell"></i></div>
                <div class="stat-label">Corpo</div>
            </div>
            <div class="stat-card" data-nav="#mind" style="cursor:pointer">
                <div style="font-size:1.5rem; margin-bottom:4px;"><i class="ph ph-flower-lotus"></i></div>
                <div class="stat-label">Mente</div>
            </div>
        </div>

        <div class="disclaimer-text">${DISCLAIMER}</div>
    `;
}
