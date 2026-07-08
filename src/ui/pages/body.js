/**
 * MindForge - Body Page
 */
import * as Storage from '../../data/storage.js';
import { Physical } from '../../physical/index.js';

export async function renderBody(container) {
    container.innerHTML = `
        <div class="page-header" style="animation: fadeInUp 0.4s ease;">
            <h1><i class="ph ph-barbell"></i> Corpo</h1>
            <p>Exercício físico: a intervenção com maior comprovação para elevar a cognição</p>
        </div>

        <div class="module-card" data-nav="#body/hiit" style="animation: fadeInUp 0.5s ease;">
            <div class="module-card-icon" style="background: rgba(239, 68, 68, 0.1);"><i class="ph ph-fire"></i></div>
            <div class="module-card-info">
                <h3>Timer HIIT</h3>
                <p>Treino intervalado de alta intensidade. Aumenta BDNF e volume do hipocampo.</p>
            </div>
        </div>

        <div class="glass-card" style="animation: fadeInUp 0.6s ease; margin-bottom: var(--sp-xl);">
            <h3 class="section-title" style="margin-bottom: var(--sp-md);"><i class="ph ph-flask"></i> Por que exercício físico?</h3>
            <div style="display: flex; flex-direction: column; gap: var(--sp-md); font-size: var(--fs-sm); color: var(--text-secondary); line-height: 1.6;">
                <div style="display:flex; gap: var(--sp-md); align-items:flex-start;">
                    <span style="font-size:1.3rem;"><i class="ph ph-brain"></i></span>
                    <span>Exercício aeróbico estimula o <strong style="color:var(--text-accent);">BDNF</strong> (fator neurotrófico), criando novos neurônios e conexões</span>
                </div>
                <div style="display:flex; gap: var(--sp-md); align-items:flex-start;">
                    <span style="font-size:1.3rem;"><i class="ph ph-trend-up"></i></span>
                    <span>HIIT e treino de força melhoram <strong style="color:var(--text-accent);">funções executivas</strong>, memória e controle inibitório</span>
                </div>
                <div style="display:flex; gap: var(--sp-md); align-items:flex-start;">
                    <span style="font-size:1.3rem;"><i class="ph ph-target"></i></span>
                    <span>Meta recomendada: <strong style="color:var(--text-accent);">+600 MET-min/semana</strong> de exercício multimodal (aeróbico + força)</span>
                </div>
                <div style="display:flex; gap: var(--sp-md); align-items:flex-start;">
                    <span style="font-size:1.3rem;"><i class="ph ph-hourglass-high"></i></span>
                    <span>Pode <strong style="color:var(--text-accent);">retardar o envelhecimento cerebral</strong> em 4 a 7 anos</span>
                </div>
            </div>
        </div>
    `;
}

export async function renderHIIT(container) {
    const hiit = Physical.hiit;
    container.innerHTML = `
        <div class="back-header" style="animation: fadeInUp 0.3s ease;">
            <button class="exercise-back-btn" data-nav="#body">←</button>
            <h2><i class="ph ph-fire"></i> Timer HIIT</h2>
        </div>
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
                    <div class="results-icon"><i class="ph ph-fire"></i></div>
                    <div class="results-title">Treino Completo!</div>
                    <div class="results-detail">${preset.name} — ${Math.floor(totalTime / 60)}min ${totalTime % 60}s</div>
                    <div class="results-xp">+30 XP <i class="ph ph-lightning"></i></div>
                    <div class="results-actions">
                        <button class="btn btn-primary btn-block" data-nav="#body/hiit">Novo Treino <i class="ph ph-arrows-clockwise"></i></button>
                        <button class="btn btn-ghost btn-block" data-nav="#body">Voltar</button>
                    </div>
                </div>
            `;
        });
    });
}
