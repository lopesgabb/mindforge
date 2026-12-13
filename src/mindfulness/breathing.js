/**
 * Mentis: respiração guiada.
 */
import * as Audio from '../core/audio.js';
import * as utils from '../core/utils.js';

export const breathing = {
    id: 'breathing',
    name: 'Respiração guiada',
    description: 'Ritmos de respiração guiados para desacelerar.',
    icon: '<i class="ph ph-wind"></i>',

    techniques: [
        {
            name: 'Quadrada',
            rhythm: '4 · 4 · 4 · 4',
            desc: 'Ritmo igual nas quatro fases. Bom para recuperar o foco antes de treinar.',
            phases: [
                { name: 'Inspire', duration: 4, to: 1 },
                { name: 'Segure', duration: 4 },
                { name: 'Expire', duration: 4, to: 0.5 },
                { name: 'Segure', duration: 4 }
            ]
        },
        {
            name: 'Compasso',
            rhythm: '5 · 5',
            desc: 'Respiração lenta e regular, cerca de seis por minuto.',
            phases: [
                { name: 'Inspire', duration: 5, to: 1 },
                { name: 'Expire', duration: 5, to: 0.5 }
            ]
        },
        {
            name: 'Suspiro duplo',
            rhythm: '2 · 1 · 6',
            desc: 'Duas inspirações seguidas e uma expiração longa. Para baixar a tensão em poucos ciclos.',
            phases: [
                { name: 'Inspire', duration: 2, to: 0.85 },
                { name: 'Mais um pouco', duration: 1, to: 1 },
                { name: 'Expire devagar', duration: 6, to: 0.5 }
            ]
        },
        {
            name: '4-7-8',
            rhythm: '4 · 7 · 8',
            desc: 'Expiração mais longa que a inspiração, para desacelerar antes de dormir.',
            phases: [
                { name: 'Inspire', duration: 4, to: 1 },
                { name: 'Segure', duration: 7 },
                { name: 'Expire', duration: 8, to: 0.5 }
            ]
        }
    ],

    durations: [
        { label: '3 min', seconds: 180 },
        { label: '5 min', seconds: 300 },
        { label: '10 min', seconds: 600 },
        { label: '15 min', seconds: 900 }
    ],

    renderSelector(container, onStart) {
        container.innerHTML = `
            <form class="breath-form" id="breath-form">
                <p class="agora-lead">Escolha um ritmo e quanto tempo. Se sentir tontura, volte a respirar normalmente.</p>
                <fieldset class="choice-group">
                    <legend class="agora-section">Ritmo</legend>
                    ${this.techniques.map((t, i) => `
                        <label class="choice-row">
                            <input type="radio" name="breath-tech" value="${i}" ${i === 0 ? 'checked' : ''}>
                            <span class="body">
                                <span class="name">${t.name} <i class="word">${t.rhythm}</i></span>
                                <span class="desc">${t.desc}</span>
                            </span>
                        </label>
                    `).join('')}
                </fieldset>
                <fieldset class="choice-group">
                    <legend class="agora-section">Duração</legend>
                    <div class="sleep-quality-options choice-pills">
                        ${this.durations.map((d, i) => `
                            <label class="sleep-quality-option">
                                <input type="radio" name="breath-dur" value="${i}" ${i === 0 ? 'checked' : ''}>
                                <span class="numeral">${d.label}</span>
                            </label>
                        `).join('')}
                    </div>
                </fieldset>
                <button class="btn btn-primary btn-block btn-lg" type="submit">Começar</button>
            </form>
        `;

        container.querySelector('#breath-form').addEventListener('submit', (event) => {
            event.preventDefault();
            const tech = Number(container.querySelector('input[name="breath-tech"]:checked')?.value) || 0;
            const dur = Number(container.querySelector('input[name="breath-dur"]:checked')?.value) || 0;
            onStart(this.techniques[tech], this.durations[dur].seconds);
        });
    },

    renderSession(container, technique, totalSeconds, onFinish) {
        const phases = technique.phases;
        let elapsed = 0;
        let phaseIdx = 0;
        let phaseElapsed = 0;
        let cycles = 0;
        let interval = null;
        let active = true;
        let scale = 0.5;

        // Montada uma vez: o círculo cresce e encolhe por transição CSS ao longo de cada fase.
        container.innerHTML = `
            <div class="breath-run">
                <div class="hiit-meta"><span id="breath-left"></span><span id="breath-cycle"></span></div>
                <div class="breath-stage">
                    <div class="breath-circle" id="breath-circle" aria-hidden="true"></div>
                    <div class="breath-label">
                        <div class="breath-phase" id="breath-phase"></div>
                        <div class="breath-count" id="breath-count" aria-hidden="true"></div>
                    </div>
                </div>
                <p class="sr-only" id="breath-live" role="status" aria-live="polite"></p>
                <div class="agora-meter thin"><span id="breath-meter"></span></div>
                <button type="button" class="btn btn-ghost btn-lg" id="stop-breathing">Encerrar</button>
            </div>
        `;
        const el = (id) => container.querySelector(id);
        const circle = el('#breath-circle');

        function startPhase() {
            const phase = phases[phaseIdx];
            if (phase.to !== undefined) scale = phase.to;
            circle.style.transitionDuration = `${phase.duration}s`;
            circle.style.transform = `scale(${scale})`;
            circle.dataset.hold = phase.to === undefined ? 'true' : 'false';
            el('#breath-phase').textContent = phase.name;
            el('#breath-live').textContent = phase.name;
        }

        function update() {
            const phase = phases[phaseIdx];
            const remaining = totalSeconds - elapsed;
            el('#breath-left').textContent = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')} restantes`;
            el('#breath-cycle').textContent = `Ciclo ${cycles + 1}`;
            el('#breath-count').textContent = Math.ceil(phase.duration - phaseElapsed);
            el('#breath-meter').style.width = `${(elapsed / totalSeconds) * 100}%`;
        }

        el('#stop-breathing').addEventListener('click', () => {
            active = false;
            clearInterval(interval);
            onFinish(elapsed, cycles);
        });

        function tick() {
            if (!active) return;
            elapsed++;
            phaseElapsed++;

            if (elapsed >= totalSeconds) {
                active = false;
                clearInterval(interval);
                Audio.vibrate([100, 50, 100]);
                onFinish(elapsed, cycles);
                return;
            }

            if (phaseElapsed >= phases[phaseIdx].duration) {
                phaseElapsed = 0;
                phaseIdx++;
                if (phaseIdx >= phases.length) {
                    phaseIdx = 0;
                    cycles++;
                }
                Audio.vibrate(50);
                startPhase();
            }
            update();
        }

        circle.style.transform = 'scale(0.5)';
        // Um quadro depois, para a primeira transição acontecer.
        requestAnimationFrame(() => { startPhase(); update(); });
        update();
        interval = utils.registerTimer(setInterval(tick, 1000));
    }
};
