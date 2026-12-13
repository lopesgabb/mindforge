/**
 * Mentis: treino intervalado
 */
import * as Storage from '../../data/storage.js';
import { Physical } from '../../physical/index.js';

export async function renderHIIT(container) {
    const hiit = Physical.hiit;
    container.innerHTML = `
        <header class="agora-head">
            <a class="agora-back" href="#habits">← Hábitos</a>
            <div class="eyebrow">sôma</div>
            <h1 class="agora-h1">Treino intervalado</h1>
        </header>
        <div id="hiit-container"></div>
    `;

    const hiitContainer = container.querySelector('#hiit-container');
    hiit.renderPresetSelector(hiitContainer, (preset) => {
        hiit.renderTimer(hiitContainer, preset, async (totalTime) => {
            // HIIT completed
            await Storage.addXP(30);
            await Storage.updateCategoryStats('physical', 80);
            await Storage.updateGeneralStats(totalTime, 1, 1);

            hiitContainer.innerHTML = `
                <div class="results-container">
                    <div class="eyebrow">${preset.name}</div>
                    <h2 class="results-title">Treino feito</h2>
                    <div class="results-detail">${Math.floor(totalTime / 60)} min ${totalTime % 60} s</div>
                    <div class="results-xp">+30 XP</div>
                    <div class="results-actions">
                        <button class="btn btn-primary btn-block" data-nav="#body/hiit">Outro treino</button>
                        <button class="btn btn-ghost btn-block" data-nav="#habits">Hábitos</button>
                    </div>
                </div>
            `;
        });
    });
}
