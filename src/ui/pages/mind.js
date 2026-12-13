/**
 * Mentis: hábitos (corpo, respiração e sono)
 */
import * as Storage from '../../data/storage.js';
import { Mindfulness } from '../../mindfulness/index.js';
import { toRoman } from '../roman.js';

export async function renderHabits(container) {
    const rows = [
        { href: '#body/hiit', name: 'Treino intervalado', word: 'sôma', desc: 'Cronômetro de esforço e pausa. Mexer o corpo com frequência é um dos hábitos mais ligados à boa saúde do cérebro.' },
        { href: '#mind/breathing', name: 'Respiração guiada', word: 'pneûma', desc: 'Ritmos de respiração para desacelerar antes de treinar ou de dormir.' },
        { href: '#mind/sleep', name: 'Registro de sono', word: 'hýpnos', desc: 'Anote como dormiu e acompanhe a semana. É no sono que o cérebro fixa boa parte do que aprendeu.' }
    ];
    container.innerHTML = `
        <header class="agora-head">
            <div class="eyebrow">Fora do ginásio</div>
            <h1 class="agora-h1">Hábitos <em>que sustentam a mente.</em></h1>
            <p class="agora-lead">O treino mental rende mais com corpo ativo, respiração calma e sono em dia.</p>
        </header>
        <div class="grega" aria-hidden="true"></div>
        <ol class="agora-index">
            ${rows.map((row, i) => `
                <li>
                    <a class="agora-index-row" href="${row.href}">
                        <span class="num">${toRoman(i + 1)}</span>
                        <span class="body">
                            <span class="name">${row.name} <i class="word">${row.word}</i></span>
                            <span class="desc">${row.desc}</span>
                        </span>
                        <span class="meta">→</span>
                    </a>
                </li>
            `).join('')}
        </ol>
        <p class="disclaimer-text">Estas ferramentas não substituem orientação médica. Se tiver alguma condição de saúde, fale com um profissional antes de começar um treino físico.</p>
    `;
}

export async function renderBreathing(container) {
    const breathing = Mindfulness.breathing;
    container.innerHTML = `
        <header class="agora-head">
            <a class="agora-back" href="#habits">← Hábitos</a>
            <div class="eyebrow">pneûma</div>
            <h1 class="agora-h1">Respiração</h1>
        </header>
        <div id="breathing-container"></div>
    `;

    const bc = container.querySelector('#breathing-container');
    breathing.renderSelector(bc, (technique, seconds) => {
        breathing.renderSession(bc, technique, seconds, async (elapsed, cycles) => {
            await Storage.addXP(20);
            await Storage.updateCategoryStats('mindfulness', 80);
            await Storage.updateGeneralStats(elapsed, 1, 1);

            bc.innerHTML = `
                <div class="results-container">
                    <div class="eyebrow">${technique.name}</div>
                    <h2 class="results-title">Sessão feita</h2>
                    <div class="results-detail">${Math.floor(elapsed / 60)} min · ${cycles} ciclos</div>
                    <div class="results-xp">+20 XP</div>
                    <div class="results-actions">
                        <button class="btn btn-primary btn-block" data-nav="#mind/breathing">Outra sessão</button>
                        <button class="btn btn-ghost btn-block" data-nav="#habits">Hábitos</button>
                    </div>
                </div>
            `;
        });
    });
}

export async function renderSleep(container) {
    container.innerHTML = `
        <header class="agora-head">
            <a class="agora-back" href="#habits">← Hábitos</a>
            <div class="eyebrow">hýpnos</div>
            <h1 class="agora-h1">Sono</h1>
        </header>
        <div id="sleep-container"></div>
    `;

    await Mindfulness.sleep.renderMain(container.querySelector('#sleep-container'));
}
