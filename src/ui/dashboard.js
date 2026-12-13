/**
 * Mentis: números do painel de progresso
 */
import * as Storage from '../data/storage.js';

/**
 * Calendário dos últimos 28 dias (treino do dia completo ou não)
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
        days.push(`<div class="cal-day ${played ? 'played' : ''} ${isToday ? 'today' : ''}" title="${dateStr}${played ? ': treino feito' : ''}"></div>`);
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
