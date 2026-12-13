import * as Storage from '../data/storage.js';
import { toRoman } from '../ui/roman.js';
/**
 * Mentis: registro de sono (horas, ciclos e qualidade da noite).
 */

export const sleep = {
    id: 'sleep-tracker',
    name: 'Registro de Sono',
    description: 'Anote como dormiu e acompanhe a semana.',
    icon: '<i class="ph ph-moon"></i>',

    hygieneTips: [
        { tip: 'Deixe as telas de lado na hora antes de dormir.' },
        { tip: 'Mantenha o quarto fresco, por volta de 18 a 20 °C.' },
        { tip: 'Evite cafeína à tarde: o efeito dura várias horas.' },
        { tip: 'Durma e acorde no mesmo horário, inclusive no fim de semana.' },
        { tip: 'Deixe o quarto escuro, com cortina ou máscara.' },
        { tip: 'Faça exercício, mas termine umas três horas antes de deitar.' },
        { tip: 'Prefira jantar leve nas duas ou três horas antes de deitar.' },
        { tip: 'Crie um ritual curto: leitura, alongamento ou respiração.' }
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

        const QUALITY = ['Péssimo', 'Ruim', 'Regular', 'Bom', 'Ótimo'];
        const logged = chartDays.filter(d => d.hours > 0);
        const chartLabel = logged.length
            ? `Horas de sono nos últimos 14 dias: ${logged.map(d => `${d.label}, ${d.hours.toFixed(1).replace('.', ',')} h`).join('; ')}`
            : 'Nenhuma noite registrada nos últimos 14 dias';

        container.innerHTML = `
            ${!todayLog ? `
                <form class="sleep-form" id="sleep-form">
                    <h2 class="agora-section">Como foi a noite</h2>
                    <div class="sleep-times">
                        <label class="sleep-field">
                            <span>Deitou às</span>
                            <input type="time" class="sleep-input" id="sleep-bedtime" value="23:00" required>
                        </label>
                        <label class="sleep-field">
                            <span>Acordou às</span>
                            <input type="time" class="sleep-input" id="sleep-waketime" value="07:00" required>
                        </label>
                    </div>
                    <fieldset class="sleep-quality">
                        <legend>Qualidade do sono</legend>
                        <div class="sleep-quality-options">
                            ${QUALITY.map((q, i) => `
                                <label class="sleep-quality-option">
                                    <input type="radio" name="sleep-quality" value="${i + 1}" ${i === 2 ? 'checked' : ''}>
                                    <span class="numeral" aria-hidden="true">${toRoman(i + 1)}</span>
                                    <span class="word">${q}</span>
                                </label>
                            `).join('')}
                        </div>
                    </fieldset>
                    <button class="btn btn-primary btn-block btn-lg" type="submit">Salvar a noite</button>
                </form>
            ` : `
                <section class="agora-load sleep-today" aria-label="Registro de hoje">
                    <span class="agora-load-value">${todayLog.hours.toFixed(1).replace('.', ',')} h</span>
                    <span class="agora-load-of">Noite registrada · ${todayLog.cycles} ciclos · ${QUALITY[todayLog.quality - 1] || ''}</span>
                </section>
            `}

            <dl class="agora-figures">
                <div><dt>Média de horas</dt><dd>${String(avgHours).replace('.', ',')}</dd></div>
                <div><dt>Qualidade média</dt><dd>${String(avgQuality).replace('.', ',')}<small> de 5</small></dd></div>
            </dl>

            <h2 class="agora-section">Últimos 14 dias <span class="agora-count">meta: 7 h ou mais</span></h2>
            <div class="agora-columns sleep-columns" role="img" aria-label="${chartLabel}">
                ${chartDays.map(d => `
                    <div class="col${d.hours > 0 && d.hours < 7 ? ' short' : ''}">
                        <span class="xp">${d.hours > 0 ? Math.round(d.hours) : ''}</span>
                        <span class="bar" style="height: ${d.hours > 0 ? Math.max(8, Math.min(100, (d.hours / 10) * 100)) : 2}%"></span>
                    </div>
                `).join('')}
                <span class="sleep-goal" style="bottom: 70%" aria-hidden="true"></span>
            </div>
            <div class="sleep-axis" aria-hidden="true"><span>${chartDays[0].label}</span><span>hoje</span></div>

            <h2 class="agora-section">Para dormir melhor</h2>
            <ol class="sleep-tips">
                ${this.hygieneTips.map((t, i) => `
                    <li><span class="agora-numeral" aria-hidden="true">${toRoman(i + 1)}</span><span>${t.tip}</span></li>
                `).join('')}
            </ol>
        `;

        if (!todayLog) {
            container.querySelector('#sleep-form').addEventListener('submit', async (event) => {
                event.preventDefault();
                const selectedQuality = Number(container.querySelector('input[name="sleep-quality"]:checked')?.value) || 3;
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
