/**
 * MindForge - Core Utilities
 */

export function shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

/** Escapa texto para HTML, inclusive aspas (seguro dentro de atributos). */
export function escapeHTML(str) {
    return String(str ?? '').replace(/[&<>'"]/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    })[ch]);
}

export function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
let activeTimers = [];

export function registerTimer(id) {
    activeTimers.push(id);
    return id;
}

export function clearTimers() {
    activeTimers.forEach(id => {
        clearInterval(id);
        clearTimeout(id);
    });
    activeTimers = [];
}

export function getActiveTimers() {
    return activeTimers;
}
