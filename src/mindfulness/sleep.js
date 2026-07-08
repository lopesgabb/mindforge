import * as Storage from '../data/storage.js';
/**
 * MindForge — Sleep Tracker
 * Log sleep patterns, calculate cycles, and track quality over time.
 */

export const sleep = {
    id: 'sleep-tracker',
    name: 'Registro de Sono',
    description: 'Registre seu sono diariamente. O sistema glinfático limpa toxinas cerebrais durante o sono, sendo crucial para memória e inteligência fluida.',
    icon: '<i class="ph ph-moon"></i>',

    hygieneTips: [
        { emoji: '📱', tip: 'Evite telas 1h antes de dormir — a luz azul suprime melatonina' },
        { emoji: '🌡️', tip: 'Mantenha o quarto fresco (18-20°C) para otimizar o sono profundo' },
        { emoji: '☕', tip: 'Sem cafeína depois das 14h — meia-vida de 5 a 6 horas' },
        { emoji: '🕐', tip: 'Durma e acorde no mesmo horário, inclusive nos fins de semana' },
        { emoji: '🌑', tip: 'Quarto escuro — use cortinas blackout ou máscara de dormir' },
        { emoji: '🏃', tip: 'Exercite-se, mas termine pelo menos 3h antes de dormir' },
        { emoji: '🍽️', tip: 'Evite refeições pesadas 2-3h antes de deitar' },
        { emoji: '📖', tip: 'Crie um ritual: leitura, alongamento, ou meditação antes de dormir' }
    ],

    async renderMain(container) {
        const today = Storage.getToday();
        const sleepData = await Storage.getSleepLog();
        const todayLog = sleepData[today];

        // Last 14 days data for chart
        const chartDays = [];
        for (let i = 13; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = Storage.getDateString(d);
            const log = sleepData[dateStr];
            chartDays.push({
                date: dateStr,
                label: d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
                hours: log ? log.hours : 0,
                quality: log ? log.quality : 0
            });
        }

        const avgHours = chartDays.filter(d => d.hours > 0).length > 0
            ? (chartDays.filter(d => d.hours > 0).reduce((s, d) => s + d.hours, 0) / chartDays.filter(d => d.hours > 0).length).toFixed(1)
            : '—';
        const avgQuality = chartDays.filter(d => d.quality > 0).length > 0
            ? (chartDays.filter(d => d.quality > 0).reduce((s, d) => s + d.quality, 0) / chartDays.filter(d => d.quality > 0).length).toFixed(1)
            : '—';

        container.innerHTML = `
            <div class="page-header" style="animation: fadeInUp 0.4s ease;">
                <h1><i class="ph ph-moon"></i> Registro de Sono</h1>
                <p>Monitore seu sono para otimizar a cognição</p>
            </div>

            ${!todayLog ? `
                <div class="glass-card" style="animation: fadeInUp 0.5s ease; margin-bottom: var(--sp-xl);">
                    <h3 style="font-family: var(--font-heading); font-weight: 700; margin-bottom: var(--sp-md);">Registrar Sono de Hoje</h3>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--sp-md); margin-bottom: var(--sp-md);">
                        <div>
                            <label style="font-size: var(--fs-xs); color: var(--text-muted); display:block; margin-bottom:4px;">Hora de dormir</label>
                            <input type="time" class="math-input" id="sleep-bedtime" value="23:00" style="width:100%;">
                        </div>
                        <div>
                            <label style="font-size: var(--fs-xs); color: var(--text-muted); display:block; margin-bottom:4px;">Hora de acordar</label>
                            <input type="time" class="math-input" id="sleep-waketime" value="07:00" style="width:100%;">
                        </div>
                    </div>
                    <div style="margin-bottom: var(--sp-md);">
                        <label style="font-size: var(--fs-xs); color: var(--text-muted); display:block; margin-bottom:8px;">Qualidade do sono</label>
                        <div class="sleep-quality-selector" id="sleep-quality" style="display: flex; gap: var(--sp-sm); justify-content: center;">
                            ${[1,2,3,4,5].map(q => `
                                <button class="sleep-star" data-quality="${q}" style="
                                    font-size: 2rem; padding: var(--sp-sm);
                                    background: none; border: none; cursor: pointer;
                                    opacity: 0.3; transition: all 0.2s;
                                "><i class="ph-fill ph-star"></i></button>
                            `).join('')}
                        </div>
                    </div>
                    <button class="btn btn-primary btn-block" id="save-sleep">Salvar Registro</button>
                </div>
            ` : `
                <div class="glass-card" style="animation: fadeInUp 0.5s ease; margin-bottom: var(--sp-xl); text-align: center;">
                    <div style="font-size: 2rem; margin-bottom: var(--sp-sm);"><i class="ph ph-check-circle"></i></div>
                    <p style="font-weight: 600;">Sono registrado hoje!</p>
                    <p style="color: var(--text-secondary); font-size: var(--fs-sm);">
                        ${todayLog.hours.toFixed(1)}h • ${todayLog.cycles} ciclos • ${'<i class="ph-fill ph-star"></i>'.repeat(todayLog.quality)}
                    </p>
                </div>
            `}

            <div class="stat-row" style="animation: fadeInUp 0.55s ease;">
                <div class="stat-card">
                    <div class="stat-value" style="color: var(--violet-400);">${avgHours}</div>
                    <div class="stat-label">Média horas</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value" style="color: var(--amber-400);">${avgQuality}</div>
                    <div class="stat-label">Média qualidade</div>
                </div>
            </div>

            <h3 class="section-title" style="animation: fadeInUp 0.6s ease;">Últimos 14 Dias</h3>
            <div class="glass-card" style="animation: fadeInUp 0.65s ease; margin-bottom: var(--sp-xl);">
                <div class="sleep-chart" style="display: flex; align-items: flex-end; gap: 4px; height: 120px; padding: var(--sp-sm) 0;">
                    ${chartDays.map(d => {
                        const h = d.hours > 0 ? Math.max(10, (d.hours / 10) * 100) : 5;
                        const color = d.hours >= 7 ? 'var(--green-400)' : d.hours >= 5 ? 'var(--amber-400)' : d.hours > 0 ? 'var(--red-400)' : 'var(--bg-tertiary)';
                        return `
                            <div style="flex:1; display:flex; flex-direction:column; align-items:center; gap:2px;">
                                <div style="font-size:9px; color:var(--text-muted);">${d.hours > 0 ? d.hours.toFixed(0) + 'h' : ''}</div>
                                <div style="width:100%; height:${h}%; background:${color}; border-radius:3px 3px 0 0; min-height:3px;"></div>
                            </div>
                        `;
                    }).join('')}
                </div>
                <div style="display:flex; justify-content:space-between; margin-top:4px;">
                    <span style="font-size:9px; color:var(--text-muted);">${chartDays[0].label}</span>
                    <span style="font-size:9px; color:var(--text-muted);">${chartDays[chartDays.length-1].label}</span>
                </div>
                <div style="display:flex; gap:var(--sp-md); justify-content:center; margin-top:var(--sp-sm);">
                    <span style="font-size:var(--fs-xs); color:var(--green-400);">● ≥7h</span>
                    <span style="font-size:var(--fs-xs); color:var(--amber-400);">● 5-7h</span>
                    <span style="font-size:var(--fs-xs); color:var(--red-400);">● <5h</span>
                </div>
            </div>

            <h3 class="section-title" style="animation: fadeInUp 0.7s ease;">Higiene do Sono</h3>
            <div class="glass-card" style="animation: fadeInUp 0.75s ease;">
                <div style="display:flex; flex-direction:column; gap: var(--sp-md);">
                    ${this.hygieneTips.map(t => `
                        <div style="display:flex; align-items:flex-start; gap: var(--sp-md);">
                            <span style="font-size:1.3rem;">${t.emoji}</span>
                            <span style="font-size: var(--fs-sm); color: var(--text-secondary); line-height:1.5;">${t.tip}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        // Quality selector
        let selectedQuality = 3;
        if (!todayLog) {
            container.querySelectorAll('.sleep-star').forEach(star => {
                star.addEventListener('click', () => {
                    selectedQuality = parseInt(star.dataset.quality);
                    container.querySelectorAll('.sleep-star').forEach((s, i) => {
                        s.style.opacity = i < selectedQuality ? '1' : '0.3';
                    });
                });
            });

            container.querySelector('#save-sleep').addEventListener('click', async () => {
                const bedtime = container.querySelector('#sleep-bedtime').value;
                const waketime = container.querySelector('#sleep-waketime').value;

                // Calculate hours
                const [bh, bm] = bedtime.split(':').map(Number);
                const [wh, wm] = waketime.split(':').map(Number);
                let hours = (wh + wm / 60) - (bh + bm / 60);
                if (hours < 0) hours += 24;

                const cycles = Math.floor(hours / 1.5);

                const sleepLog = await Storage.getSleepLog();
                sleepLog[today] = {
                    bedtime, waketime, hours, cycles,
                    quality: selectedQuality,
                    date: today
                };

                // Keep last 90 days
                const keys = Object.keys(sleepLog).sort();
                if (keys.length > 90) {
                    keys.slice(0, keys.length - 90).forEach(k => delete sleepLog[k]);
                }

                await Storage.saveSleepLog(sleepLog);

                // Award XP for logging
                await Storage.addXP(10);

                // Re-render
                await this.renderMain(container);
            });
        }
    }
};
